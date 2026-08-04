import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "@collabflow/shared";

export type CollabSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function createCollabSocket(token?: string): CollabSocket {
  return io(import.meta.env.VITE_SOCKET_URL ?? "http://localhost:4000", {
    withCredentials: true,
    autoConnect: false,
    auth: { token }
  });
}
