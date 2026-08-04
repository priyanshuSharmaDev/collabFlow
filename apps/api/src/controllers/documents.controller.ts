import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import * as documents from "../services/document.service";
import { created, fail, ok } from "../utils/api-response";
import { param } from "../utils/route-params";

export async function list(req: Request, res: Response) {
  const page = Number(req.query.page);
  const pageSize = Number(req.query.pageSize);
  const result = await documents.listDocuments(req.user!.id, { ...req.query, page, pageSize } as never);
  return ok(res, result.items, { page, pageSize, total: result.total });
}

export async function create(req: Request, res: Response) {
  return created(res, await documents.createDocument(req.user!.id, req.body.title));
}

export async function get(req: Request, res: Response) {
  const document = await prisma.document.findUnique({
    where: { id: param(req, "id") },
    include: { owner: { select: { id: true, name: true, email: true, avatarUrl: true } }, collaborators: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } }
  });
  if (!document) return fail(res, 404, "DOCUMENT_NOT_FOUND", "Document not found.");
  return ok(res, document, { role: req.documentRole });
}

export async function update(req: Request, res: Response) {
  return ok(res, await documents.updateDocument(req.user!.id, param(req, "id"), req.body));
}

export async function trash(req: Request, res: Response) {
  return ok(res, await documents.softDeleteDocument(req.user!.id, param(req, "id")));
}

export async function restore(req: Request, res: Response) {
  return ok(res, await documents.restoreDocument(req.user!.id, param(req, "id")));
}

export async function permanentDelete(req: Request, res: Response) {
  await prisma.document.delete({ where: { id: param(req, "id") } });
  return ok(res, { deleted: true });
}

export async function duplicate(req: Request, res: Response) {
  const copy = await documents.duplicateDocument(req.user!.id, param(req, "id"));
  if (!copy) return fail(res, 404, "DOCUMENT_NOT_FOUND", "Document not found.");
  return created(res, copy);
}

export async function star(req: Request, res: Response) {
  return ok(res, await documents.setStarred(param(req, "id"), true));
}

export async function unstar(req: Request, res: Response) {
  return ok(res, await documents.setStarred(param(req, "id"), false));
}

export async function collaborators(req: Request, res: Response) {
  return ok(res, await prisma.documentCollaborator.findMany({ where: { documentId: param(req, "id") }, include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } }));
}

export async function addCollaborator(req: Request, res: Response) {
  const collaborator = await documents.addCollaborator(param(req, "id"), req.body.email, req.body.role, req.user!.id);
  if (!collaborator) return fail(res, 404, "USER_NOT_FOUND", "User not found.");
  return created(res, collaborator);
}

export async function updateCollaborator(req: Request, res: Response) {
  return ok(res, await prisma.documentCollaborator.update({ where: { documentId_userId: { documentId: param(req, "id"), userId: param(req, "userId") } }, data: { role: req.body.role } }));
}

export async function removeCollaborator(req: Request, res: Response) {
  await prisma.documentCollaborator.delete({ where: { documentId_userId: { documentId: param(req, "id"), userId: param(req, "userId") } } });
  return ok(res, { removed: true });
}
