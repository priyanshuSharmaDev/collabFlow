import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { created, ok } from "../utils/api-response";
import { param } from "../utils/route-params";

export async function list(req: Request, res: Response) {
  return ok(res, await prisma.comment.findMany({ where: { documentId: param(req, "id"), parentId: null, deletedAt: null }, include: { replies: true, author: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: "asc" } }));
}

export async function create(req: Request, res: Response) {
  const documentId = param(req, "id");
  const comment = await prisma.comment.create({ data: { documentId, authorId: req.user!.id, content: req.body.content, anchorData: req.body.anchorData } });
  await prisma.activityLog.create({ data: { documentId, actorId: req.user!.id, action: "COMMENT_ADDED" } });
  return created(res, comment);
}

export async function update(req: Request, res: Response) {
  return ok(res, await prisma.comment.update({ where: { id: param(req, "commentId"), authorId: req.user!.id }, data: { content: req.body.content } }));
}

export async function remove(req: Request, res: Response) {
  return ok(res, await prisma.comment.update({ where: { id: param(req, "commentId"), authorId: req.user!.id }, data: { deletedAt: new Date() } }));
}

export async function reply(req: Request, res: Response) {
  const parent = await prisma.comment.findUniqueOrThrow({ where: { id: param(req, "commentId") } });
  return created(res, await prisma.comment.create({ data: { documentId: parent.documentId, parentId: parent.id, authorId: req.user!.id, content: req.body.content } }));
}

export async function resolve(req: Request, res: Response) {
  const comment = await prisma.comment.update({ where: { id: param(req, "commentId") }, data: { resolvedAt: new Date(), resolvedBy: req.user!.id } });
  await prisma.activityLog.create({ data: { documentId: comment.documentId, actorId: req.user!.id, action: "COMMENT_RESOLVED" } });
  return ok(res, comment);
}

export async function reopen(req: Request, res: Response) {
  return ok(res, await prisma.comment.update({ where: { id: param(req, "commentId") }, data: { resolvedAt: null, resolvedBy: null } }));
}
