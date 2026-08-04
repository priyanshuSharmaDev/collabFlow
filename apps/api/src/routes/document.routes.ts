import { Router } from "express";
import { collaboratorSchema, completeFileSchema, createCommentSchema, createDocumentSchema, createVersionSchema, documentQuerySchema, idParamSchema, presignFileSchema, updateCollaboratorSchema, updateCommentSchema, updateDocumentSchema } from "@collabflow/shared";
import * as comments from "../controllers/comments.controller";
import * as documents from "../controllers/documents.controller";
import * as files from "../controllers/files.controller";
import * as versions from "../controllers/versions.controller";
import { prisma } from "../config/prisma";
import { requireAuth } from "../middleware/auth";
import { requireDocumentRole } from "../middleware/permissions";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";
import { param } from "../utils/route-params";

export const documentRouter = Router();

documentRouter.use(requireAuth);
documentRouter.get("/", validate({ query: documentQuerySchema }), asyncHandler(documents.list));
documentRouter.post("/", validate({ body: createDocumentSchema }), asyncHandler(documents.create));
documentRouter.get("/:id", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(documents.get));
documentRouter.patch("/:id", validate({ params: idParamSchema, body: updateDocumentSchema }), requireDocumentRole("EDITOR"), asyncHandler(documents.update));
documentRouter.delete("/:id", validate({ params: idParamSchema }), requireDocumentRole("OWNER"), asyncHandler(documents.trash));
documentRouter.post("/:id/restore", validate({ params: idParamSchema }), requireDocumentRole("OWNER"), asyncHandler(documents.restore));
documentRouter.delete("/:id/permanent", validate({ params: idParamSchema }), requireDocumentRole("OWNER"), asyncHandler(documents.permanentDelete));
documentRouter.post("/:id/duplicate", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(documents.duplicate));
documentRouter.post("/:id/star", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(documents.star));
documentRouter.delete("/:id/star", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(documents.unstar));

documentRouter.get("/:id/collaborators", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(documents.collaborators));
documentRouter.post("/:id/collaborators", validate({ params: idParamSchema, body: collaboratorSchema }), requireDocumentRole("OWNER"), asyncHandler(documents.addCollaborator));
documentRouter.patch("/:id/collaborators/:userId", validate({ body: updateCollaboratorSchema }), requireDocumentRole("OWNER"), asyncHandler(documents.updateCollaborator));
documentRouter.delete("/:id/collaborators/:userId", requireDocumentRole("OWNER"), asyncHandler(documents.removeCollaborator));

documentRouter.get("/:id/versions", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(versions.list));
documentRouter.get("/:id/versions/:versionId", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(versions.get));
documentRouter.post("/:id/versions", validate({ params: idParamSchema, body: createVersionSchema }), requireDocumentRole("EDITOR"), asyncHandler(versions.create));
documentRouter.post("/:id/versions/:versionId/restore", validate({ params: idParamSchema }), requireDocumentRole("OWNER"), asyncHandler(versions.restore));

documentRouter.get("/:id/comments", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(comments.list));
documentRouter.post("/:id/comments", validate({ params: idParamSchema, body: createCommentSchema }), requireDocumentRole("COMMENTER"), asyncHandler(comments.create));
documentRouter.post("/:id/files/presign", validate({ params: idParamSchema, body: presignFileSchema }), requireDocumentRole("EDITOR"), asyncHandler(files.presign));
documentRouter.post("/:id/files/complete", validate({ params: idParamSchema, body: completeFileSchema }), requireDocumentRole("EDITOR"), asyncHandler(files.complete));
documentRouter.get("/:id/files", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(files.list));

documentRouter.get("/:id/activity", validate({ params: idParamSchema }), requireDocumentRole("VIEWER"), asyncHandler(async (req, res) => ok(res, await prisma.activityLog.findMany({ where: { documentId: param(req, "id") }, orderBy: { createdAt: "desc" } }))));

documentRouter.patch("/comments/:commentId", validate({ body: updateCommentSchema }), asyncHandler(comments.update));
documentRouter.delete("/comments/:commentId", asyncHandler(comments.remove));
documentRouter.post("/comments/:commentId/replies", validate({ body: createCommentSchema }), asyncHandler(comments.reply));
documentRouter.post("/comments/:commentId/resolve", asyncHandler(comments.resolve));
documentRouter.post("/comments/:commentId/reopen", asyncHandler(comments.reopen));
documentRouter.delete("/files/:fileId", asyncHandler(files.remove));
