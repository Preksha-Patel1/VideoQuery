const GENAI_SERVICE_URL = (
    process.env.GENAI_SERVICE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const GENAI_REQUEST_TIMEOUT_MS = 180_000;

interface AskGenAIInput {
    transcript: string;
    videoId: string;
    videoUrl: string;
    question: string;
}

class GenAIServiceError extends Error {
    public readonly statusCode: number;
    public readonly expose: boolean;

    constructor(message: string, statusCode: number, expose = true) {
        super(message);
        this.name = "GenAIServiceError";
        this.statusCode = statusCode;
        this.expose = expose;
    }
}

export const askGenAI = async (data: AskGenAIInput) => {
    const startTime = Date.now();
    let response: Response;

    try {
        response = await fetch(
            `${GENAI_SERVICE_URL}/api/rag/ask`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    transcript: data.transcript,
                    video_id: data.videoId,
                    video_url: data.videoUrl,
                    question: data.question,
                }),
                signal: AbortSignal.timeout(GENAI_REQUEST_TIMEOUT_MS),
            }
        );
    } catch (error) {
        if (error instanceof Error && error.name === "TimeoutError") {
            throw new GenAIServiceError(
                `GenAI service timed out after ${GENAI_REQUEST_TIMEOUT_MS / 1000}s while processing video ${data.videoId}.`,
                504
            );
        }
        throw new GenAIServiceError(
            "GenAI service is currently unavailable. Please ensure the Python service is running on port 8000.",
            502
        );
    }

    const elapsedMs = Date.now() - startTime;
    console.log(
        `[GenAI] video_id=${data.videoId} status=${response.status} duration=${elapsedMs}ms`
    );

    if (!response.ok) {
        const errorText = await response.text();
        let detail = errorText;

        try {
            const parsed = JSON.parse(errorText) as { detail?: string };
            if (typeof parsed.detail === "string") {
                detail = parsed.detail;
            }
        } catch {
            // Keep raw text when response is not JSON
        }

        const isRateLimit =
            response.status === 429 ||
            detail.includes("429") ||
            detail.includes("RESOURCE_EXHAUSTED");

        console.error(
            `[GenAI Error] video_id=${data.videoId} status=${response.status}: ${detail}`
        );

        if (isRateLimit) {
            throw new GenAIServiceError(
                "Gemini API rate limit exceeded. Please wait a minute and try again.",
                429
            );
        }

        throw new GenAIServiceError(
            "The analysis service failed to generate an answer for this video.",
            502
        );
    }

    return await response.json();
};