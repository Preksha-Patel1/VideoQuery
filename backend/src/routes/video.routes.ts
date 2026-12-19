
import { Router } from "express";
import { z } from "zod";

import validateRequest from "../middleware/validateRequest.js";
import { processVideo } from "../controllers/video.controller.js";

const router = Router();

const youtubeUrlSchema = z
  .string()
  .url("Invalid video URL")
  .regex(
    /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//,
    "Only YouTube URLs are supported"
  );

export const videoSchema = z.object({
  videoUrl: youtubeUrlSchema,
});

export const askVideoSchema = z.object({
  videoUrl: youtubeUrlSchema,
  question: z
    .string()
    .trim()
    .min(1, "Question is required")
    .max(1000, "Question is too long"),
});

router.post(
  "/process",
  validateRequest(videoSchema),
  processVideo
);

export default router;