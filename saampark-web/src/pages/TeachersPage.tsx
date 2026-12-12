import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { publicApi, resolveMediaUrl } from '../api/publicApi';
import { EmptyState, ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { PublicTeacherDirectoryItem } from '../types/api';

export function TeachersPage() {
  const [search, setSearch] = useState('');
  const [teachers, setTeachers] = useState<PublicTeacherDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getTeachers({
        search: search.trim() || undefined,
        limit: 24,
      });
      setTeachers(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teachers.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadTeachers, 200);
    return () => clearTimeout(timer);
  }, [loadTeachers]);

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-3xl glass-panel p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
              Saampark Faculty
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
              Our Teachers &amp; Mentors
            </h1>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or specialization..."
              className="w-full rounded-2xl bg-white/80 border border-white px-10 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E8B00]/40"
            />
          </div>
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadTeachers} />
        ) : loading ? (
          <LoadingCards count={4} />
        ) : teachers.length === 0 ? (
          <EmptyState
            title="No faculty members found"
            description="Try adjusting your search query."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => {
              const avatar = resolveMediaUrl(teacher.avatarUrl);
              return (
              <div
                key={teacher.id}
                className="rounded-3xl glass-panel glass-hover p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={teacher.fullName}
                        className="h-16 w-16 rounded-2xl object-cover shrink-0 bg-slate-200"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#0B2545] to-[#2E8B00] text-white flex items-center justify-center font-display font-bold text-xl shrink-0">
                        {teacher.fullName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#2E8B00]">
                        {teacher.teacherCode}
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#0B2545] truncate">
                        {teacher.fullName}
                      </h2>
                      {teacher.specialization && (
                        <p className="text-xs font-semibold text-slate-600 truncate">
                          {teacher.specialization}
                        </p>
                      )}
                    </div>
                  </div>

                  {teacher.qualification && (
                    <p className="text-xs font-medium text-[#0B2545]/80">
                      {teacher.qualification}
                    </p>
                  )}

                  {teacher.biography && (
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {teacher.biography}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-white/70 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <BookOpen className="h-3.5 w-3.5 text-[#2E8B00]" />
                    {teacher.publishedCoursesCount} published{' '}
                    {teacher.publishedCoursesCount === 1 ? 'course' : 'courses'}
                  </span>
                  <Link
                    to={`/teachers/${encodeURIComponent(teacher.teacherCode || teacher.id)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0B2545] hover:text-[#2E8B00]"
                  >
                    Profile <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
