import crypto from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env, isProduction } from "../config/env";

export function signAccessToken(user: { id: string; email: string; name: string }) {
  const options: SignOptions = { subject: user.id, expiresIn: env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"] };
  return jwt.sign({ email: user.email, name: user.name }, env.JWT_ACCESS_SECRET, {
    ...options
  });
}

export function signRefreshToken(userId: string, familyId: string) {
  const options: SignOptions = { subject: userId, expiresIn: env.REFRESH_TOKEN_TTL as SignOptions["expiresIn"] };
  return jwt.sign({ familyId }, env.JWT_REFRESH_SECRET, {
    ...options
  });
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? ("none" as const) : ("lax" as const),
    path: "/"
  };
}
