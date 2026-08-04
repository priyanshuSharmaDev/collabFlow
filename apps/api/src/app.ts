import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { errorHandler } from "./middleware/error-handler";
import { authRouter } from "./routes/auth.routes";
import { documentRouter } from "./routes/document.routes";
import { ok } from "./utils/api-response";

export function createApp() {
  const app = express();
  app.use(pinoHttp({ logger }));
  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(rateLimit({ windowMs: 60_000, limit: 180, standardHeaders: true, legacyHeaders: false }));

  app.get("/health", (_req, res) => ok(res, { status: "ok" }));
  app.get("/ready", async (_req, res, next) => {
    try {
      const [{ prisma }, { redis }] = await Promise.all([import("./config/prisma"), import("./config/redis")]);
      await prisma.$queryRaw`SELECT 1`;
      await redis.ping();
      ok(res, { postgres: "ok", redis: "ok" });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/auth", authRouter);
  app.use("/api/documents", documentRouter);
  app.use(errorHandler);
  return app;
}
