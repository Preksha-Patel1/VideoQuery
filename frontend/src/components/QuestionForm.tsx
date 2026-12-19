import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Link2,
  Loader2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { isValidYouTubeUrl } from "../utils/youtube";

const MAX_QUESTION_LENGTH = 1000;

interface QuestionFormProps {
  videoUrl: string;
  question: string;
  isLoading: boolean;
  onVideoUrlChange: (value: string) => void;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
}

export function QuestionForm({
  videoUrl,
  question,
  isLoading,
  onVideoUrlChange,
  onQuestionChange,
  onSubmit,
}: QuestionFormProps) {
  const [urlError, setUrlError] = useState<string | null>(null);
  const [questionError, setQuestionError] = useState<string | null>(null);

  const trimmedUrl = videoUrl.trim();
  const hasValidUrl = trimmedUrl.length > 0 && isValidYouTubeUrl(trimmedUrl);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let isValid = true;

    if (!trimmedUrl) {
      setUrlError("Please enter a YouTube video URL.");
      isValid = false;
    } else if (!isValidYouTubeUrl(trimmedUrl)) {
      setUrlError(
        "Please enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID)."
      );
      isValid = false;
    } else {
      setUrlError(null);
    }

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setQuestionError("Please enter a question about the video.");
      isValid = false;
    } else if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
      setQuestionError(
        `Please keep your question under ${MAX_QUESTION_LENGTH} characters.`
      );
      isValid = false;
    } else {
      setQuestionError(null);
    }

    if (isValid) {
      onSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 sm:p-8"
    >
      <div className="space-y-6">
        {/* YouTube URL Field */}
        <div>
          <label
            htmlFor="video-url"
            className="mb-2 flex items-center justify-between text-sm font-medium text-slate-700"
          >
            <span className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              YouTube Video URL
            </span>
            {hasValidUrl && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Valid link
              </span>
            )}
          </label>
          <input
            id="video-url"
            name="videoUrl"
            type="url"
            value={videoUrl}
            onChange={(event) => {
              onVideoUrlChange(event.target.value);
              if (urlError) setUrlError(null);
            }}
            disabled={isLoading}
            placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
            aria-invalid={Boolean(urlError)}
            aria-describedby={urlError ? "video-url-error" : undefined}
            className={`w-full rounded-xl border bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base ${
              urlError
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
            }`}
          />
          {urlError && (
            <p
              id="video-url-error"
              role="alert"
              className="mt-2 text-xs text-red-600 sm:text-sm"
            >
              {urlError}
            </p>
          )}
        </div>

        {/* Question Field */}
        <div>
          <label
            htmlFor="video-question"
            className="mb-2 flex items-center justify-between text-sm font-medium text-slate-700"
          >
            <span className="flex items-center gap-2">
              <MessageSquareText
                className="h-4 w-4 text-indigo-600"
                aria-hidden="true"
              />
              Your Question
            </span>
            <span className="text-xs font-normal text-slate-400">
              {question.length}/{MAX_QUESTION_LENGTH}
            </span>
          </label>
          <textarea
            id="video-question"
            name="question"
            rows={3}
            maxLength={MAX_QUESTION_LENGTH}
            value={question}
            onChange={(event) => {
              onQuestionChange(event.target.value);
              if (questionError) setQuestionError(null);
            }}
            disabled={isLoading}
            placeholder="What are the key takeaways explained in this video?"
            aria-invalid={Boolean(questionError)}
            aria-describedby={questionError ? "video-question-error" : undefined}
            className={`w-full resize-y rounded-xl border bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base ${
              questionError
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
            }`}
          />
          {questionError && (
            <p
              id="video-question-error"
              role="alert"
              className="mt-2 text-xs text-red-600 sm:text-sm"
            >
              {questionError}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-500/30 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>Ask Question</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
