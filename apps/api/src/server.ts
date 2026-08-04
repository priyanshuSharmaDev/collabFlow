import http from "node:http";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { prisma } from "./config/prisma";
import { redis } from "./config/redis";
import { createSocketServer } from "./socket/socket-server";

const app = createApp();
const server = http.createServer(app);
const io = await createSocketServer(server);

server.listen(env.PORT, () => logger.info({ port: env.PORT }, "api listening"));

async function shutdown(signal: string) {
  logger.info({ signal }, "shutting down");
  io.close();
  server.close(async () => {
    await prisma.$disconnect();
    redis.disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
