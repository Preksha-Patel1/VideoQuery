"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.askVideoSchema = exports.videoSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const validateRequest_js_1 = __importDefault(require("../middleware/validateRequest.js"));
const video_controller_js_1 = require("../controllers/video.controller.js");
const router = (0, express_1.Router)();
const youtubeUrlSchema = zod_1.z
    .string()
    .url("Invalid video URL")
    .regex(/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//, "Only YouTube URLs are supported");
exports.videoSchema = zod_1.z.object({
    videoUrl: youtubeUrlSchema,
});
exports.askVideoSchema = zod_1.z.object({
    videoUrl: youtubeUrlSchema,
    question: zod_1.z
        .string()
        .trim()
        .min(1, "Question is required")
        .max(1000, "Question is too long"),
});
router.post("/process", (0, validateRequest_js_1.default)(exports.videoSchema), video_controller_js_1.processVideo);
exports.default = router;
//# sourceMappingURL=video.routes.js.map