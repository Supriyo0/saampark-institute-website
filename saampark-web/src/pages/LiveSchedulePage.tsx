import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock } from 'lucide-react';
import { publicApi } from '../api/publicApi';
import { EmptyState, ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { LiveClassItem } from '../types/api';

export function LiveSchedulePage() {
  const [items, setItems] = useState<LiveClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getLiveSchedule({ limit: 30 });
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load live schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl glass-panel p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
            <Calendar className="h-4 w-4" />
            Live Calendar Preview
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
            Upcoming Live Classes
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live and scheduled sessions across all published Saampark Institute courses.
          </p>
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadSchedule} />
        ) : loading ? (
          <LoadingCards count={3} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No upcoming live sessions scheduled"
            description="As soon as faculty schedule new live classes for published cohorts, they will appear here automatically."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl glass-panel p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        item.status === 'LIVE'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.batchLabel && (
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.batchLabel}
                      </span>
                    )}
                    {item.subject && (
                      <span className="text-xs font-semibold text-[#2E8B00]">
                        {item.subject.name}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#0B2545]">
                    {item.title}
                  </h2>

                  {item.description && (
                    <p className="text-xs text-slate-600">{item.description}</p>
                  )}

                  <div className="text-xs text-slate-600">
                    {item.course && (
                      <Link
                        to={`/courses/${item.course.slug}`}
                        className="font-bold text-[#0B2545] hover:text-[#2E8B00]"
                      >
                        {item.course.title}
                      </Link>
                    )}
                    {item.teacherName && <span> • {item.teacherName}</span>}
                  </div>
                </div>

                <div className="shrink-0 rounded-2xl bg-white/80 border border-white px-4 py-3 text-xs font-semibold text-[#0B2545] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#2E8B00]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Starts</span>
                  </div>
                  <p>
                    {new Date(item.scheduledStartAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
