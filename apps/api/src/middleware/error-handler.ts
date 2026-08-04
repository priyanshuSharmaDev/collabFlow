import type { ErrorRequestHandler } from "express";
import { logger } from "../config/logger";
import { fail } from "../utils/api-response";

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  req.log?.error({ error }, "request failed");
  logger.error({ error }, "unhandled error");
  return fail(res, 500, "INTERNAL_SERVER_ERROR", "Something went wrong.");
};
