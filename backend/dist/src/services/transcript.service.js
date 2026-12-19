"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getVideoTranscript = void 0;
const youtube_transcript_plus_1 = require("youtube-transcript-plus");
const getVideoTranscript = async (videoUrl) => {
    // Fetch transcript segments from YouTube
    const segments = await (0, youtube_transcript_plus_1.fetchTranscript)(videoUrl);
    if (!segments || segments.length === 0) {
        throw new Error("No transcript available for this video");
    }
    // Combine all segments into one continuous text
    const transcriptText = segments
        .map((segment) => segment.text)
        .join(" ");
    return {
        transcriptText,
        segments: segments.map((segment) => ({
            text: segment.text,
            start: segment.offset,
            duration: segment.duration,
        })),
        totalSegments: segments.length,
    };
};
exports.getVideoTranscript = getVideoTranscript;
//# sourceMappingURL=transcript.service.js.map