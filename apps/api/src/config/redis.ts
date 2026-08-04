import Redis from "ioredis";
import { env } from "./env";
import { logger } from "./logger";

export const redis = new Redis(env.REDIS_URL, {
  keyPrefix: "collabflow:",
  maxRetriesPerRequest: 3,
  retryStrategy: (attempt) => Math.min(attempt * 100, 2000)
});

redis.on("error", (error) => logger.error({ error }, "redis error"));
redis.on("connect", () => logger.info("redis connected"));

export const duplicateRedis = () => redis.duplicate({ keyPrefix: "collabflow:" });
