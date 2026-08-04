import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { fail } from "../utils/api-response";

export const validate =
  (schema: { body?: ZodSchema; params?: ZodSchema; query?: ZodSchema }) =>
  (req: Request, res: Response, next: NextFunction) => {
    const body = schema.body?.safeParse(req.body);
    if (body && !body.success) return fail(res, 400, "VALIDATION_ERROR", "Invalid request body.", body.error.issues);
    const params = schema.params?.safeParse(req.params);
    if (params && !params.success) return fail(res, 400, "VALIDATION_ERROR", "Invalid route params.", params.error.issues);
    const query = schema.query?.safeParse(req.query);
    if (query && !query.success) return fail(res, 400, "VALIDATION_ERROR", "Invalid query params.", query.error.issues);

    if (body) req.body = body.data;
    if (params) req.params = params.data as Request["params"];
    if (query) req.query = query.data as Request["query"];
    return next();
  };
