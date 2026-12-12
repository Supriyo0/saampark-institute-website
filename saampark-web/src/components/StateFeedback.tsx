import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export function LoadingCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-3xl glass-panel p-5 animate-pulse space-y-4">
          <div className="h-36 rounded-2xl bg-slate-200/80" />
          <div className="h-4 w-2/3 rounded bg-slate-200/80" />
          <div className="h-3 w-full rounded bg-slate-200/60" />
          <div className="h-8 w-1/2 rounded-xl bg-slate-200/80" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-3xl glass-panel border-red-200/80 bg-red-50/70 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-display text-sm font-bold text-red-900">
            Unable to load live data
          </p>
          <p className="text-xs text-red-700 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl glass-panel p-8 text-center space-y-2">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100/80 text-slate-500">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-bold text-[#0B2545]">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mx-auto">{description}</p>
    </div>
  );
}
