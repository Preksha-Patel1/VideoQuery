import { useState } from "react";
import { Header } from "./components/Header";
import { QuestionForm } from "./components/QuestionForm";
import { LoadingState } from "./components/LoadingState";
import { AnswerCard } from "./components/AnswerCard";
import { ErrorAlert } from "./components/ErrorAlert";
import { askVideoQuestion, VideoQueryApiError } from "./services/videoQueryApi";
import type { AskVideoData } from "./types/api";

export function App() {
  const [videoUrl, setVideoUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answerData, setAnswerData] = useState<AskVideoData | null>(null);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setAnswerData(null);

    try {
      const result = await askVideoQuestion({ videoUrl, question });
      setAnswerData(result);
    } catch (err) {
      if (err instanceof VideoQueryApiError) {
        setError(err.message);
      } else {
        setError(
          "An unexpected error occurred while processing your request. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Understand videos through{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              conversation.
            </span>
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
            Paste any YouTube video URL and ask a question. VideoQuery analyzes
            the transcript and delivers clear, accurate answers in seconds.
          </p>
        </section>

        {/* Form & Results */}
        <div className="mx-auto mt-10 max-w-2xl space-y-6">
          <QuestionForm
            videoUrl={videoUrl}
            question={question}
            isLoading={isLoading}
            onVideoUrlChange={setVideoUrl}
            onQuestionChange={setQuestion}
            onSubmit={handleSubmit}
          />

          {error && (
            <ErrorAlert message={error} onDismiss={() => setError(null)} />
          )}

          {isLoading && <LoadingState />}

          {!isLoading && answerData && <AnswerCard result={answerData} />}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-slate-400">
        Powered by VideoQuery RAG Pipeline
      </footer>
    </div>
  );
}

export default App;
