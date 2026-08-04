import { describe, expect, it } from "vitest";
import request from "supertest";

process.env.WEB_ORIGIN = "http://localhost:5173";
process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/collabflow";
process.env.REDIS_URL = "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET = "test-access-secret-at-least-24-chars";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-at-least-24-chars";
process.env.AWS_S3_BUCKET = "collabflow-test";

describe("health", () => {
  it("returns a standard success envelope", async () => {
    const { createApp } = await import("../src/app");
    const response = await request(createApp()).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
