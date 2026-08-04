import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { fail } from "../utils/api-response";

type AccessTokenPayload = {
  sub: string;
  email: string;
  name: string;
};

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.accessToken;
  if (!token) return fail(res, 401, "UNAUTHENTICATED", "Authentication is required.");

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    const user = await prisma.user.findFirst({
      where: { id: payload.sub, deletedAt: null },
      select: { id: true, email: true, name: true }
    });
    if (!user) return fail(res, 401, "UNAUTHENTICATED", "Authentication is required.");
    req.user = user;
    return next();
  } catch {
    return fail(res, 401, "UNAUTHENTICATED", "Authentication is required.");
  }
}
