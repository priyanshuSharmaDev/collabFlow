import type { DocumentRole, Prisma } from "@prisma/client";
import { nanoid } from "nanoid";
import { prisma } from "../config/prisma";

export async function listDocuments(userId: string, query: { page: number; pageSize: number; search?: string; view: string; sort: string; direction: "asc" | "desc" }) {
  const accessFilter: Prisma.DocumentWhereInput =
    query.view === "owned" ? { ownerId: userId } : { OR: [{ ownerId: userId }, { collaborators: { some: { userId } } }] };
  const deletedFilter = query.view === "trash" ? { deletedAt: { not: null } } : { deletedAt: null };
  const viewFilter: Prisma.DocumentWhereInput =
    query.view === "starred" ? { isStarred: true } : query.view === "shared" ? { collaborators: { some: { userId } }, ownerId: { not: userId } } : {};
  const searchFilter = query.search ? { title: { contains: query.search, mode: "insensitive" as const } } : {};
  const where = { AND: [accessFilter, deletedFilter, viewFilter, searchFilter] };
  const [items, total] = await prisma.$transaction([
    prisma.document.findMany({
      where,
      include: { owner: { select: { id: true, name: true, email: true, avatarUrl: true } }, collaborators: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } },
      orderBy: { [query.sort]: query.direction },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize
    }),
    prisma.document.count({ where })
  ]);
  return { items, total };
}

export async function createDocument(userId: string, title: string) {
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${nanoid(8)}`;
  return prisma.$transaction(async (tx) => {
    const document = await tx.document.create({
      data: {
        title,
        slug,
        ownerId: userId,
        collaborators: { create: { userId, role: "OWNER" } },
        activities: { create: { actorId: userId, action: "DOCUMENT_CREATED" } }
      }
    });
    return document;
  });
}

export async function updateDocument(userId: string, documentId: string, input: { title?: string }) {
  const data: Prisma.DocumentUpdateInput = {};
  if (input.title) data.title = input.title;
  const updated = await prisma.document.update({ where: { id: documentId }, data });
  if (input.title) {
    await prisma.activityLog.create({ data: { documentId, actorId: userId, action: "DOCUMENT_RENAMED", metadata: { title: input.title } } });
  }
  return updated;
}

export async function duplicateDocument(userId: string, documentId: string) {
  const source = await prisma.document.findUnique({ where: { id: documentId } });
  if (!source) return null;
  return createDocument(userId, `${source.title} copy`);
}

export async function setStarred(documentId: string, isStarred: boolean) {
  return prisma.document.update({ where: { id: documentId }, data: { isStarred } });
}

export async function softDeleteDocument(userId: string, documentId: string) {
  const document = await prisma.document.update({ where: { id: documentId }, data: { deletedAt: new Date() } });
  await prisma.activityLog.create({ data: { documentId, actorId: userId, action: "DOCUMENT_TRASHED" } });
  return document;
}

export async function restoreDocument(userId: string, documentId: string) {
  const document = await prisma.document.update({ where: { id: documentId }, data: { deletedAt: null } });
  await prisma.activityLog.create({ data: { documentId, actorId: userId, action: "DOCUMENT_RESTORED" } });
  return document;
}

export async function addCollaborator(documentId: string, email: string, role: DocumentRole, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { email } });
    if (!user) return null;
    const collaborator = await tx.documentCollaborator.upsert({
      where: { documentId_userId: { documentId, userId: user.id } },
      create: { documentId, userId: user.id, role },
      update: { role }
    });
    await tx.activityLog.create({ data: { documentId, actorId, action: "COLLABORATOR_INVITED", metadata: { userId: user.id, role } } });
    return collaborator;
  });
}
