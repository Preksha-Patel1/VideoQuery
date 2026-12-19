import { Loader2 } from "lucide-react";

export function LoadingState() {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="animate-fade-in-up rounded-2xl border border-indigo-100 bg-white p-6 shadow-md shadow-indigo-100/40 sm:p-8"
    >
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <div className="mt-4 sm:mt-0">
          <h2 className="text-base font-semibold text-slate-900">
            Analyzing video and generating your answer...
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Reading the transcript, finding the most relevant moments, and
            preparing a clear response. This usually takes a few seconds.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3" aria-hidden="true">
        <div className="h-3.5 w-11/12 animate-pulse rounded-full bg-slate-100" />
        <div className="h-3.5 w-full animate-pulse rounded-full bg-slate-100" />
        <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-slate-100" />
      </div>
    </section>
  );
}
