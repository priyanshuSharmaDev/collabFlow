import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { created, ok } from "../utils/api-response";
import { param } from "../utils/route-params";

export async function list(req: Request, res: Response) {
  return ok(res, await prisma.documentVersion.findMany({ where: { documentId: param(req, "id") }, orderBy: { createdAt: "desc" } }));
}

export async function get(req: Request, res: Response) {
  return ok(res, await prisma.documentVersion.findFirstOrThrow({ where: { id: param(req, "versionId"), documentId: param(req, "id") } }));
}

export async function create(req: Request, res: Response) {
  const document = await prisma.document.findUniqueOrThrow({ where: { id: param(req, "id") } });
  const version = await prisma.documentVersion.create({ data: { documentId: document.id, version: document.currentVersion, label: req.body.label, createdById: req.user!.id } });
  await prisma.activityLog.create({ data: { documentId: document.id, actorId: req.user!.id, action: "VERSION_CREATED", metadata: { versionId: version.id } } });
  return created(res, version);
}

export async function restore(req: Request, res: Response) {
  const documentId = param(req, "id");
  const version = await prisma.documentVersion.findFirstOrThrow({ where: { id: param(req, "versionId"), documentId } });
  await prisma.document.update({ where: { id: documentId }, data: { currentVersion: version.version, latestSnapshotId: version.snapshotId } });
  await prisma.activityLog.create({ data: { documentId, actorId: req.user!.id, action: "VERSION_RESTORED", metadata: { versionId: version.id } } });
  return ok(res, { restored: true });
}
