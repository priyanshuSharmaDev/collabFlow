import { z } from "zod";
export const createCommentSchema = z.object({
    content: z.string().trim().min(1).max(4000),
    parentId: z.string().uuid().optional(),
    anchorData: z.record(z.unknown()).optional()
});
export const updateCommentSchema = z.object({
    content: z.string().trim().min(1).max(4000)
});
