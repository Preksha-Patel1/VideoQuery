import type {
  ApiErrorResponse,
  AskVideoData,
  AskVideoRequest,
  AskVideoResponse,
} from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export class VideoQueryApiError extends Error {
  public readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "VideoQueryApiError";
    this.status = status;
  }
}

function getFriendlyErrorMessage(
  status: number,
  payload: ApiErrorResponse | null
): string {
  const rawMessage = payload?.message?.toLowerCase() ?? "";
  const firstValidationError = payload?.errors?.[0]?.message;

  if (
    rawMessage.includes("transcript") ||
    rawMessage.includes("caption") ||
    rawMessage.includes("subtitle")
  ) {
    return "No transcript is available for this video. Please try another YouTube video that has captions enabled.";
  }

  if (status === 400) {
    if (firstValidationError) {
      return firstValidationError;
    }
    if (rawMessage.includes("invalid youtube") || rawMessage.includes("invalid video")) {
      return "Please enter a valid YouTube video URL (for example, https://www.youtube.com/watch?v=dQw4w9WgXcQ).";
    }
    return payload?.message && payload.message.length < 180
      ? payload.message
      : "Please check your YouTube URL and question and try again.";
  }

  if (status === 404) {
    return "The requested API endpoint could not be found. Please check your API configuration.";
  }

  if (status === 429) {
    return "Too many requests right now. Please wait a moment and try again.";
  }

  if (status >= 500) {
    return "We couldn't generate an answer for this video right now. The video may not have an available transcript, or the analysis service encountered an issue. Please try again.";
  }

  return "Something went wrong while processing your request. Please try again.";
}

export async function askVideoQuestion(
  request: AskVideoRequest
): Promise<AskVideoData> {
  if (!API_BASE_URL) {
    throw new VideoQueryApiError(
      "API URL is not configured. Please set VITE_API_URL in your frontend environment file."
    );
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/genai/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        videoUrl: request.videoUrl.trim(),
        question: request.question.trim(),
      }),
    });
  } catch {
    throw new VideoQueryApiError(
      "Unable to reach the VideoQuery backend. Please verify that the server is running and try again."
    );
  }

  let payload: AskVideoResponse | ApiErrorResponse | null = null;

  try {
    payload = (await response.json()) as AskVideoResponse | ApiErrorResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new VideoQueryApiError(
      getFriendlyErrorMessage(response.status, payload as ApiErrorResponse | null),
      response.status
    );
  }

  const successPayload = payload as AskVideoResponse | null;

  if (
    !successPayload ||
    !successPayload.success ||
    !successPayload.data ||
    !successPayload.data.success ||
    typeof successPayload.data.answer !== "string" ||
    !successPayload.data.answer.trim()
  ) {
    throw new VideoQueryApiError(
      "The server returned an unexpected response. Please try asking your question again."
    );
  }

  return successPayload.data;
}
