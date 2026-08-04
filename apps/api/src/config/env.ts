import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().url(),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(24),
  JWT_REFRESH_SECRET: z.string().min(24),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL: z.string().default("30d"),
  AWS_REGION: z.string().default("us-east-1"),
  AWS_S3_BUCKET: z.string().min(1),
  AWS_CLOUDFRONT_URL: z.string().optional(),
  AWS_UPLOAD_MAX_SIZE_MB: z.coerce.number().int().positive().default(10),
  LOG_LEVEL: z.string().default("info")
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === "production";
