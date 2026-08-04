import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Request, Response } from "express";
import { nanoid } from "nanoid";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { s3 } from "../services/s3.service";
import { created, fail, ok } from "../utils/api-response";
import { param } from "../utils/route-params";

const allowedMimeTypes = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf", "text/plain"]);

export async function presign(req: Request, res: Response) {
  if (!allowedMimeTypes.has(req.body.mimeType)) return fail(res, 400, "UNSUPPORTED_FILE_TYPE", "This file type is not allowed.");
  if (req.body.fileSize > env.AWS_UPLOAD_MAX_SIZE_MB * 1024 * 1024) return fail(res, 400, "FILE_TOO_LARGE", "File exceeds upload limit.");
  const storageKey = `documents/${param(req, "id")}/${nanoid(32)}`;
  const command = new PutObjectCommand({ Bucket: env.AWS_S3_BUCKET, Key: storageKey, ContentType: req.body.mimeType, ContentLength: req.body.fileSize });
  return ok(res, { storageKey, uploadUrl: await getSignedUrl(s3, command, { expiresIn: 300 }) });
}

export async function complete(req: Request, res: Response) {
  const file = await prisma.fileAsset.create({
    data: { documentId: param(req, "id"), uploadedBy: req.user!.id, fileName: req.body.fileName, storageKey: req.body.storageKey, mimeType: req.body.mimeType, fileSize: req.body.fileSize, url: req.body.url }
  });
  await prisma.activityLog.create({ data: { documentId: param(req, "id"), actorId: req.user!.id, action: "FILE_UPLOADED", metadata: { fileId: file.id } } });
  return created(res, file);
}

export async function list(req: Request, res: Response) {
  return ok(res, await prisma.fileAsset.findMany({ where: { documentId: param(req, "id"), deletedAt: null }, orderBy: { createdAt: "desc" } }));
}

export async function remove(req: Request, res: Response) {
  return ok(res, await prisma.fileAsset.update({ where: { id: param(req, "fileId") }, data: { deletedAt: new Date() } }));
}
