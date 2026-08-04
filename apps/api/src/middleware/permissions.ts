import type { NextFunction, Request, Response } from "express";
import type { DocumentRole } from "@prisma/client";
import { prisma } from "../config/prisma";
import { param } from "../utils/route-params";
import { fail } from "../utils/api-response";

const roleRank: Record<DocumentRole, number> = {
  VIEWER: 1,
  COMMENTER: 2,
  EDITOR: 3,
  OWNER: 4
};

export function can(role: DocumentRole, minimum: DocumentRole) {
  return roleRank[role] >= roleRank[minimum];
}

export const requireDocumentRole =
  (minimum: DocumentRole) => async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return fail(res, 401, "UNAUTHENTICATED", "Authentication is required.");
    const documentId = param(req, "id");
    const document = await prisma.document.findFirst({
      where: { id: documentId, deletedAt: null },
      include: { collaborators: { where: { userId: req.user.id } } }
    });
    if (!document) return fail(res, 404, "DOCUMENT_NOT_FOUND", "Document not found.");
    const role = document.ownerId === req.user.id ? "OWNER" : document.collaborators[0]?.role;
    if (!role || !can(role, minimum)) return fail(res, 403, "FORBIDDEN", "You do not have access to this document.");
    req.documentRole = role;
    return next();
  };
