import { WebhookEndpoint } from "../models/WebhookEndpoint.js";
import { WebhookDelivery } from "../models/WebhookDelivery.js";
import { CacheService } from "./CacheService.js";
import { logger } from "../utils/logger.js";

export class WebhookService {
  static async dispatch(tenantId, event, payload) {
    try {
      const { webhookQueue } = await import("../workers/webhookWorker.js");

      const cacheKey = `webhooks:${tenantId}`;
      let endpoints = await CacheService.get(cacheKey);

      if (!endpoints) {
        endpoints = await WebhookEndpoint.find({
          tenantId,
          isActive: true,
        }).lean();
        await CacheService.set(cacheKey, endpoints, 300);
      }

      const subscribed = endpoints.filter(
        (ep) => ep.events.includes(event) || ep.events.includes("*")
      );

      for (const endpoint of subscribed) {
        const delivery = await WebhookDelivery.create({
          tenantId,
          endpointId: endpoint._id,
          event,
          payload,
          status: "pending",
        });

        await webhookQueue.add("deliverWebhook", {
          deliveryId: delivery._id.toString(),
        });
      }
    } catch (err) {
      logger.error({
        msg: "WebhookService.dispatch failed",
        event,
        error: err.message,
      });
    }
  }
}