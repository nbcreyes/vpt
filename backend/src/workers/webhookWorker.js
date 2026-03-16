import { Queue, Worker } from "bullmq";
import crypto from "crypto";
import { redis } from "../config/redis.js";
import { WebhookDelivery } from "../models/WebhookDelivery.js";
import { WebhookEndpoint } from "../models/WebhookEndpoint.js";
import { logger } from "../utils/logger.js";

// Retry delay schedule in milliseconds
const RETRY_DELAYS = [
  1 * 60 * 1000,   // attempt 1:  1 minute
  5 * 60 * 1000,   // attempt 2:  5 minutes
  30 * 60 * 1000,  // attempt 3: 30 minutes
  2 * 60 * 60 * 1000,  // attempt 4:  2 hours
  8 * 60 * 60 * 1000,  // attempt 5:  8 hours
];

// Exported so WebhookService can enqueue jobs
export const webhookQueue = new Queue("webhooks", { connection: redis });

async function processDelivery(job) {
  const { deliveryId } = job.data;

  const delivery = await WebhookDelivery.findById(deliveryId);
  if (!delivery) {
    logger.warn({ msg: "WebhookDelivery not found", deliveryId });
    return;
  }

  const endpoint = await WebhookEndpoint.findById(delivery.endpointId);
  if (!endpoint || !endpoint.isActive) {
    await WebhookDelivery.findByIdAndUpdate(deliveryId, { status: "failed" });
    return;
  }

  const body = JSON.stringify({
    event: delivery.event,
    data: delivery.payload,
    deliveredAt: new Date().toISOString(),
  });

  const signature = crypto
    .createHmac("sha256", endpoint.secret ?? "")
    .update(body)
    .digest("hex");

  let statusCode = null;
  let responseBody = "";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Event": delivery.event,
        "X-Webhook-Signature": `sha256=${signature}`,
        "X-Webhook-Delivery": deliveryId,
      },
      body,
      signal: controller.signal,
    });

    clearTimeout(timeout);
    statusCode = response.status;
    responseBody = await response.text().catch(() => "");

    if (response.ok) {
      await WebhookDelivery.findByIdAndUpdate(deliveryId, {
        status: "delivered",
        statusCode,
        responseBody,
        attemptCount: delivery.attemptCount + 1,
      });
      await WebhookEndpoint.findByIdAndUpdate(endpoint._id, {
        lastTriggeredAt: new Date(),
      });
      logger.debug({ msg: "Webhook delivered", deliveryId, url: endpoint.url });
      return;
    }
  } catch (err) {
    responseBody = err.message;
    logger.warn({ msg: "Webhook request failed", deliveryId, error: err.message });
  }

  // Non-2xx or fetch error — schedule retry or mark failed
  const attemptCount = delivery.attemptCount + 1;
  const delay = RETRY_DELAYS[attemptCount - 1];

  if (delay) {
    const nextRetryAt = new Date(Date.now() + delay);
    await WebhookDelivery.findByIdAndUpdate(deliveryId, {
      statusCode,
      responseBody,
      attemptCount,
      nextRetryAt,
    });
    await webhookQueue.add(
      "deliverWebhook",
      { deliveryId },
      { delay }
    );
    logger.info({ msg: "Webhook retry scheduled", deliveryId, nextRetryAt });
  } else {
    await WebhookDelivery.findByIdAndUpdate(deliveryId, {
      status: "failed",
      statusCode,
      responseBody,
      attemptCount,
    });
    await WebhookEndpoint.findByIdAndUpdate(endpoint._id, {
      $inc: { failureCount: 1 },
    });
    logger.error({ msg: "Webhook delivery permanently failed", deliveryId });
  }
}

export function startWebhookWorker() {
  const worker = new Worker("webhooks", processDelivery, {
    connection: redis,
    concurrency: 5,
  });

  worker.on("failed", (job, err) => {
    logger.error({ msg: "Webhook job failed", jobId: job?.id, error: err.message });
  });

  // Graceful shutdown
  process.on("SIGTERM", async () => {
    logger.info("Shutting down webhook worker...");
    await worker.close();
    process.exit(0);
  });

  logger.info("Webhook worker started");
  return worker;
}