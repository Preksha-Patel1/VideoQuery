"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askVideoQuestion = void 0;
const genai_service_js_1 = require("../services/genai-service.js");
const transcript_service_js_1 = require("../services/transcript.service.js");
const askVideoQuestion = async (req, res, next) => {
    try {
        const { videoUrl, question } = req.body;
        // Step 1: Extract video ID
        const url = new URL(videoUrl);
        let videoId = "";
        if (url.hostname.includes("youtu.be")) {
            videoId = url.pathname.slice(1);
        }
        else {
            videoId = url.searchParams.get("v") || "";
        }
        if (!videoId) {
            res.status(400).json({
                success: false,
                message: "Invalid YouTube video URL"
            });
            return;
        }
        // Step 2: Extract transcript using existing service
        const transcriptData = await (0, transcript_service_js_1.getVideoTranscript)(videoUrl);
        // Step 3: Send transcript and question to Python
        const result = await (0, genai_service_js_1.askGenAI)({
            transcript: transcriptData.transcriptText,
            videoId,
            videoUrl,
            question
        });
        // Step 4: Return final answer
        res.status(200).json({
            success: true,
            message: "Video question answered successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
exports.askVideoQuestion = askVideoQuestion;
//# sourceMappingURL=genai.controller.js.map