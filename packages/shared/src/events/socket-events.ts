import type { CollaboratorPresence } from "../types/domain";

export type DocumentOperationPayload = {
  documentId: string;
  update: string;
  clientId: string;
  operationId: string;
  baseVersion?: number;
};

export type CursorPayload = {
  documentId: string;
  anchor: number;
  head: number;
  color: string;
};

export type ServerToClientEvents = {
  "document:sync": (payload: { documentId: string; update: string; version: number }) => void;
  "document:operation": (payload: DocumentOperationPayload & { version: number; userId: string }) => void;
  "document:ack": (payload: { operationId: string; version: number }) => void;
  "document:snapshot": (payload: { documentId: string; snapshotId: string; version: number }) => void;
  "presence:list": (payload: { documentId: string; users: CollaboratorPresence[] }) => void;
  "presence:update": (payload: { documentId: string; user: CollaboratorPresence }) => void;
  "cursor:update": (payload: CursorPayload & { userId: string }) => void;
  "selection:update": (payload: CursorPayload & { userId: string }) => void;
  "comment:created": (payload: { documentId: string; commentId: string }) => void;
  "comment:updated": (payload: { documentId: string; commentId: string }) => void;
  "comment:deleted": (payload: { documentId: string; commentId: string }) => void;
  "document:title-updated": (payload: { documentId: string; title: string }) => void;
  "collaborator:joined": (payload: { documentId: string; user: CollaboratorPresence }) => void;
  "collaborator:left": (payload: { documentId: string; userId: string }) => void;
  notification: (payload: { id: string; type: string; message: string }) => void;
  error: (payload: { code: string; message: string }) => void;
};

export type ClientToServerEvents = {
  "document:join": (payload: { documentId: string }) => void;
  "document:leave": (payload: { documentId: string }) => void;
  "document:operation": (payload: DocumentOperationPayload) => void;
  "presence:update": (payload: { documentId: string; activity: "viewing" | "typing" | "idle" }) => void;
  "cursor:update": (payload: CursorPayload) => void;
  "selection:update": (payload: CursorPayload) => void;
};
