
import { Request, Response, NextFunction } from "express";
import { getVideoTranscript } from "../services/transcript.service.js";

export const processVideo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { videoUrl } = req.body;

    const result = await getVideoTranscript(videoUrl);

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
  } catch (error) {
    next(error);
  }
};
