import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { hashToken, signAccessToken, signRefreshToken } from "./token.service";

const refreshTtlMs = 30 * 24 * 60 * 60 * 1000;

export async function register(input: { name: string; email: string; password: string }) {
  const passwordHash = await argon2.hash(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      preferences: { create: {} }
    },
    select: { id: true, name: true, email: true, avatarUrl: true }
  });
  return createSession(user);
}

export async function login(input: { email: string; password: string }) {
  const user = await prisma.user.findFirst({ where: { email: input.email, deletedAt: null } });
  if (!user || !(await argon2.verify(user.passwordHash, input.password))) return null;
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return createSession({ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl });
}

export async function createSession(user: { id: string; name: string; email: string; avatarUrl?: string | null }) {
  const familyId = nanoid(32);
  const refreshToken = signRefreshToken(user.id, familyId);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      familyId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshTtlMs)
    }
  });
  return { user, accessToken: signAccessToken(user), refreshToken };
}

export async function rotateRefreshToken(refreshToken: string) {
  const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string; familyId: string };
  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    await prisma.refreshToken.updateMany({
      where: { familyId: payload.familyId },
      data: { revokedAt: new Date() }
    });
    return null;
  }
  const user = await prisma.user.findFirst({
    where: { id: payload.sub, deletedAt: null },
    select: { id: true, name: true, email: true, avatarUrl: true }
  });
  if (!user) return null;
  const next = signRefreshToken(user.id, payload.familyId);
  await prisma.$transaction([
    prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date(), replacedById: hashToken(next) } }),
    prisma.refreshToken.create({
      data: { userId: user.id, familyId: payload.familyId, tokenHash: hashToken(next), expiresAt: new Date(Date.now() + refreshTtlMs) }
    })
  ]);
  return { user, accessToken: signAccessToken(user), refreshToken: next };
}
