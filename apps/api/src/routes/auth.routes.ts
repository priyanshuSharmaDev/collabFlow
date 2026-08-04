import { Router } from "express";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "@collabflow/shared";
import * as controller from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";

export const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), asyncHandler(controller.register));
authRouter.post("/login", validate({ body: loginSchema }), asyncHandler(controller.login));
authRouter.post("/refresh", asyncHandler(controller.refresh));
authRouter.post("/logout", asyncHandler(controller.logout));
authRouter.post("/forgot-password", validate({ body: forgotPasswordSchema }), asyncHandler(controller.forgotPassword));
authRouter.post("/reset-password", validate({ body: resetPasswordSchema }), asyncHandler(controller.resetPassword));
authRouter.get("/me", requireAuth, asyncHandler(controller.me));
