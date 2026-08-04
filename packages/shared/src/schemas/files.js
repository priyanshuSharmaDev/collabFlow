import { z } from "zod";
export const presignFileSchema = z.object({
    fileName: z.string().trim().min(1).max(240),
    mimeType: z.string().trim().min(3).max(120),
    fileSize: z.number().int().min(1)
});
export const completeFileSchema = presignFileSchema.extend({
    storageKey: z.string().min(20).max(500),
    url: z.string().url().optional()
});
