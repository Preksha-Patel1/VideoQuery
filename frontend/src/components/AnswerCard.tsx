import { useState } from "react";
import { Check, Copy, ExternalLink, Sparkles } from "lucide-react";
import type { AskVideoData } from "../types/api";
import { getYouTubeWatchUrl } from "../utils/youtube";

interface AnswerCardProps {
  result: AskVideoData;
}

export function AnswerCard({ result }: AnswerCardProps) {
  const [copied, setCopied] = useState(false);

  const paragraphs = result.answer
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="answer-heading"
      className="animate-fade-in-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2
            id="answer-heading"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Answer
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {result.video_id && (
            <a
              href={getYouTubeWatchUrl(result.video_id)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <span>Watch video</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* User Question */}
      <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Your question
        </p>
        <p className="mt-1 text-sm font-medium text-slate-800 sm:text-base">
          {result.question}
        </p>
      </div>

      {/* Generated Answer */}
      <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 sm:text-base sm:leading-7">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))
        ) : (
          <p className="whitespace-pre-line">{result.answer}</p>
        )}
      </div>
    </section>
  );
}
