import type { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { Server, type Socket } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import type { ClientToServerEvents, ServerToClientEvents } from "@collabflow/shared";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { duplicateRedis, redis } from "../config/redis";
import { can } from "../middleware/permissions";

type InterServerEvents = Record<string, never>;
type SocketData = { user: { id: string; name: string; email: string; avatarUrl?: string | null } };

const colors: [string, ...string[]] = ["#2563EB", "#7C3AED", "#16A34A", "#D97706", "#DC2626", "#0891B2"];

export async function createSocketServer(httpServer: HttpServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(httpServer, {
    cors: { origin: env.WEB_ORIGIN, credentials: true }
  });

  io.adapter(createAdapter(duplicateRedis(), duplicateRedis()));

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;
      if (!token) return next(new Error("UNAUTHENTICATED"));
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub: string };
      const user = await prisma.user.findFirst({ where: { id: payload.sub, deletedAt: null }, select: { id: true, name: true, email: true, avatarUrl: true } });
      if (!user) return next(new Error("UNAUTHENTICATED"));
      socket.data.user = user;
      return next();
    } catch {
      return next(new Error("UNAUTHENTICATED"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("document:join", async ({ documentId }) => {
      const role = await resolveDocumentRole(documentId, socket.data.user.id);
      if (!role) return socket.emit("error", { code: "FORBIDDEN", message: "You do not have access to this document." });
      const room = `document:${documentId}`;
      await socket.join(room);
      const user = {
        userId: socket.data.user.id,
        name: socket.data.user.name,
        avatarUrl: socket.data.user.avatarUrl,
        color: colorFor(socket.data.user.id),
        activity: "viewing" as const,
        lastSeenAt: new Date().toISOString()
      };
      await redis.hset(`presence:${documentId}`, socket.data.user.id, JSON.stringify(user));
      await redis.expire(`presence:${documentId}`, 60);
      const users = await readPresence(documentId);
      socket.emit("presence:list", { documentId, users });
      socket.to(room).emit("collaborator:joined", { documentId, user });
    });

    socket.on("document:leave", async ({ documentId }) => {
      await leaveDocument(socket, documentId);
    });

    socket.on("document:operation", async (payload) => {
      const role = await resolveDocumentRole(payload.documentId, socket.data.user.id);
      if (!role || !can(role, "EDITOR")) return socket.emit("error", { code: "FORBIDDEN", message: "Edit access is required." });
      const existing = await prisma.documentOperation.findUnique({ where: { operationId: payload.operationId } });
      if (existing) return socket.emit("document:ack", { operationId: payload.operationId, version: existing.version });
      const saved = await prisma.$transaction(async (tx) => {
        const document = await tx.document.update({ where: { id: payload.documentId }, data: { currentVersion: { increment: 1 } } });
        const operation = await tx.documentOperation.create({
          data: { documentId: payload.documentId, userId: socket.data.user.id, version: document.currentVersion, operationId: payload.operationId, update: Buffer.from(payload.update, "base64") }
        });
        return operation;
      });
      socket.emit("document:ack", { operationId: payload.operationId, version: saved.version });
      socket.to(`document:${payload.documentId}`).emit("document:operation", { ...payload, version: saved.version, userId: socket.data.user.id });
    });

    socket.on("presence:update", async ({ documentId, activity }) => {
      const presence = { userId: socket.data.user.id, name: socket.data.user.name, avatarUrl: socket.data.user.avatarUrl, color: colorFor(socket.data.user.id), activity, lastSeenAt: new Date().toISOString() };
      await redis.hset(`presence:${documentId}`, socket.data.user.id, JSON.stringify(presence));
      await redis.expire(`presence:${documentId}`, 60);
      socket.to(`document:${documentId}`).emit("presence:update", { documentId, user: presence });
    });

    socket.on("cursor:update", (payload) => socket.to(`document:${payload.documentId}`).emit("cursor:update", { ...payload, userId: socket.data.user.id }));
    socket.on("selection:update", (payload) => socket.to(`document:${payload.documentId}`).emit("selection:update", { ...payload, userId: socket.data.user.id }));

    socket.on("disconnecting", () => {
      for (const room of socket.rooms) {
        if (room.startsWith("document:")) void leaveDocument(socket, room.replace("document:", ""));
      }
    });
  });

  return io;
}

async function resolveDocumentRole(documentId: string, userId: string) {
  const document = await prisma.document.findFirst({ where: { id: documentId, deletedAt: null }, include: { collaborators: { where: { userId } } } });
  if (!document) return null;
  return document.ownerId === userId ? "OWNER" : document.collaborators[0]?.role ?? null;
}

async function readPresence(documentId: string) {
  const values = await redis.hvals(`presence:${documentId}`);
  return values.map((value) => JSON.parse(value));
}

async function leaveDocument(socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>, documentId: string) {
  await redis.hdel(`presence:${documentId}`, socket.data.user.id);
  await socket.leave(`document:${documentId}`);
  socket.to(`document:${documentId}`).emit("collaborator:left", { documentId, userId: socket.data.user.id });
}

function hash(input: string) {
  return input.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function colorFor(userId: string) {
  return colors[Math.abs(hash(userId)) % colors.length] ?? colors[0];
}
