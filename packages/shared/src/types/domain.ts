export const documentRoles = ["OWNER", "EDITOR", "COMMENTER", "VIEWER"] as const;
export type DocumentRole = (typeof documentRoles)[number];

export const linkAccessLevels = ["RESTRICTED", "VIEW", "COMMENT", "EDIT"] as const;
export type LinkAccessLevel = (typeof linkAccessLevels)[number];

export type SaveState = "idle" | "saving" | "saved" | "offline" | "error";
export type ConnectionState = "connecting" | "connected" | "reconnecting" | "disconnected";

export type CollaboratorPresence = {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  color: string;
  activity: "viewing" | "typing" | "idle";
  lastSeenAt: string;
};
