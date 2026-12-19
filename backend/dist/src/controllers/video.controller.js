"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processVideo = void 0;
const transcript_service_js_1 = require("../services/transcript.service.js");
const processVideo = async (req, res, next) => {
    try {
        const { videoUrl } = req.body;
        const result = await (0, transcript_service_js_1.getVideoTranscript)(videoUrl);
        res.status(200).json({
            success: true,
            message: "Video transcript extracted successfully",
            data: {
                videoUrl,
                transcript: result.transcriptText,
                segments: result.segments,
                totalSegments: result.totalSegments,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.processVideo = processVideo;
//# sourceMappingURL=video.controller.js.map