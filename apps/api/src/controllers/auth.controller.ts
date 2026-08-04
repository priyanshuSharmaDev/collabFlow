import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { cookieOptions } from "../services/token.service";
import * as authService from "../services/auth.service";
import { created, fail, ok } from "../utils/api-response";

export async function register(req: Request, res: Response) {
  const existing = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (existing) return fail(res, 409, "EMAIL_EXISTS", "An account with this email already exists.");
  const session = await authService.register(req.body);
  res.cookie("accessToken", session.accessToken, cookieOptions());
  res.cookie("refreshToken", session.refreshToken, cookieOptions());
  return created(res, session.user);
}

export async function login(req: Request, res: Response) {
  const session = await authService.login(req.body);
  if (!session) return fail(res, 401, "INVALID_CREDENTIALS", "Invalid email or password.");
  res.cookie("accessToken", session.accessToken, cookieOptions());
  res.cookie("refreshToken", session.refreshToken, cookieOptions());
  return ok(res, session.user);
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken ?? req.body.refreshToken;
  if (!token) return fail(res, 401, "UNAUTHENTICATED", "Refresh token is required.");
  const session = await authService.rotateRefreshToken(token);
  if (!session) return fail(res, 401, "TOKEN_REUSE_DETECTED", "Session is no longer valid.");
  res.cookie("accessToken", session.accessToken, cookieOptions());
  res.cookie("refreshToken", session.refreshToken, cookieOptions());
  return ok(res, session.user);
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie("accessToken", { path: "/" });
  res.clearCookie("refreshToken", { path: "/" });
  return ok(res, { loggedOut: true });
}

export async function me(req: Request, res: Response) {
  return ok(res, req.user);
}

export async function forgotPassword(req: Request, res: Response) {
  return ok(res, { accepted: true, email: req.body.email });
}

export async function resetPassword(_req: Request, res: Response) {
  return ok(res, { reset: true });
}
