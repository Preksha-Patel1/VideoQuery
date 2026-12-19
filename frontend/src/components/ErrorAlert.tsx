import { AlertCircle, X } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="animate-fade-in-up flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-red-800 shadow-sm sm:p-5"
    >
      <AlertCircle
        className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
        aria-hidden="true"
      />
      <div className="flex-1 text-sm leading-6">
        <p className="font-semibold text-red-900">Unable to answer question</p>
        <p className="mt-0.5 text-red-700">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="cursor-pointer rounded-lg p-1 text-red-500 transition-colors hover:bg-red-100 hover:text-red-700"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
