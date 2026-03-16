import IORedis from "ioredis";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

function createClient(name) {
  const client = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy: (times) => {
      if (times > 10) return null;
      return Math.min(times * 500, 3000);
    },
  });

  client.on("connect", () => logger.info(`Redis [${name}] connected`));
  client.on("error", (err) =>
    logger.error({ msg: `Redis [${name}] error`, error: err.message })
  );

  return client;
}

export const redis = createClient("main");
export const pubClient = createClient("pub");
export const subClient = createClient("sub");

export async function connectRedis() {
  await Promise.all(
    [
      { client: redis, name: "main" },
      { client: pubClient, name: "pub" },
      { client: subClient, name: "sub" },
    ].map(
      ({ client, name }) =>
        new Promise((resolve, reject) => {
          if (client.status === "ready") return resolve();
          client.once("ready", resolve);
          client.once("error", reject);
          if (client.status === "wait") client.connect().catch(() => {});
        })
    )
  );
  logger.info("All Redis clients ready");
}