
import { fetchTranscript } from "youtube-transcript-plus";

export const getVideoTranscript = async (videoUrl: string) => {
  // Fetch transcript segments from YouTube
  const segments = await fetchTranscript(videoUrl);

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
