import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { publicApi } from '../api/publicApi';
import { EmptyState, ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { ApiMeta, PublicAnnouncement } from '../types/api';

export function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getAnnouncements({ page, limit: 10 });
      setAnnouncements(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl glass-panel p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600">
            <Bell className="h-4 w-4" />
            Official Updates
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
            Public Notice Board
          </h1>
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadAnnouncements} />
        ) : loading ? (
          <LoadingCards count={3} />
        ) : announcements.length === 0 ? (
          <EmptyState
            title="No public announcements"
            description="Institute notices and admission updates will appear here when published."
          />
        ) : (
          <>
            <div className="space-y-4">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="rounded-3xl glass-panel p-6 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        ann.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ann.priority}
                    </span>
                    <time className="text-xs font-medium text-slate-500">
                      {new Date(ann.publishAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </time>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B2545]">
                    {ann.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {ann.body}
                  </p>
                </article>
              ))}
            </div>

            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl glass-pill px-4 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold text-slate-700">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-xl glass-pill px-4 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
