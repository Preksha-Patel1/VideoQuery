import { Request, Response, NextFunction } from "express";

import { askGenAI } from "../services/genai-service.js";
import { getVideoTranscript } from "../services/transcript.service.js";


export const askVideoQuestion = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { videoUrl, question } = req.body;

        // Step 1: Extract video ID
        const url = new URL(videoUrl);

        let videoId = "";

        if (url.hostname.includes("youtu.be")) {
            videoId = url.pathname.slice(1);
        } else {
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
        const transcriptData = await getVideoTranscript(videoUrl);

        // Step 3: Send transcript and question to Python
        const result = await askGenAI({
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

    } catch (error) {
        next(error);
    }
};