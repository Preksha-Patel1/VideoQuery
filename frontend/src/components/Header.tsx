import { Play } from "lucide-react";

export function Header() {
  return (
    <header className="w-full border-b border-slate-200/70 bg-white/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
            <Play className="h-5 w-5 fill-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              VideoQuery
            </p>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Ask anything about any YouTube video.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
