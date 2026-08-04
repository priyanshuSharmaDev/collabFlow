import { z } from "zod";
const documentRoleValues = ["OWNER", "EDITOR", "COMMENTER", "VIEWER"] as const;
const linkAccessLevelValues = ["RESTRICTED", "VIEW", "COMMENT", "EDIT"] as const;

export const idParamSchema = z.object({ id: z.string().uuid() });

export const documentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
  view: z.enum(["all", "owned", "shared", "recent", "starred", "trash"]).default("all"),
  sort: z.enum(["title", "createdAt", "updatedAt"]).default("updatedAt"),
  direction: z.enum(["asc", "desc"]).default("desc")
});

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1).max(180),
  templateId: z.string().uuid().optional()
});

export const updateDocumentSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  content: z.unknown().optional()
});

export const collaboratorSchema = z.object({
  email: z.string().email().max(320).toLowerCase(),
  role: z.enum(documentRoleValues)
});

export const updateCollaboratorSchema = z.object({
  role: z.enum(documentRoleValues)
});

export const shareLinkSchema = z.object({
  accessLevel: z.enum(linkAccessLevelValues),
  expiresAt: z.string().datetime().optional()
});

export const createVersionSchema = z.object({
  label: z.string().trim().max(120).optional()
});

export type DocumentQuery = z.infer<typeof documentQuerySchema>;
