import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Users } from 'lucide-react';
import {
  formatCurrencyINR,
  getCourseBuyRedirectUrl,
  publicApi,
  resolveMediaUrl,
} from '../api/publicApi';
import { ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { PublicTeacherProfile } from '../types/api';

export function TeacherDetailPage() {
  const { teacherIdOrCode } = useParams<{ teacherIdOrCode: string }>();
  const [teacher, setTeacher] = useState<PublicTeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!teacherIdOrCode) return;
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getTeacherByIdOrCode(teacherIdOrCode);
      setTeacher(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teacher profile.');
    } finally {
      setLoading(false);
    }
  }, [teacherIdOrCode]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="px-3 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <LoadingCards count={2} />
        </div>
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className="px-3 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <Link to="/teachers" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]">
            <ArrowLeft className="h-4 w-4" /> Back to Teachers
          </Link>
          <ErrorBanner message={error || 'Teacher not found.'} onRetry={loadProfile} />
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          to="/teachers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545] hover:text-[#2E8B00]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Teachers
        </Link>

        <div className="rounded-3xl glass-panel p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
          {resolveMediaUrl(teacher.avatarUrl) ? (
            <img
              src={resolveMediaUrl(teacher.avatarUrl)!}
              alt={teacher.fullName}
              className="h-24 w-24 rounded-3xl object-cover shrink-0 bg-slate-200"
            />
          ) : (
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-[#0B2545] to-[#2E8B00] text-white flex items-center justify-center font-display font-bold text-2xl shrink-0">
              {teacher.fullName
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
          )}

          <div className="space-y-2 flex-1">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {teacher.teacherCode}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
              {teacher.fullName}
            </h1>
            {teacher.specialization && (
              <p className="text-sm font-semibold text-[#2E8B00]">{teacher.specialization}</p>
            )}
            {teacher.qualification && (
              <p className="text-xs font-medium text-slate-600">{teacher.qualification}</p>
            )}
            {teacher.biography && (
              <p className="text-sm text-slate-700 pt-2 leading-relaxed">{teacher.biography}</p>
            )}

            <div className="flex flex-wrap gap-4 pt-3">
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/75 px-3.5 py-2 text-xs font-bold text-[#0B2545]">
                <BookOpen className="h-4 w-4 text-[#2E8B00]" />
                {teacher.stats.publishedCoursesCount} Courses
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/75 px-3.5 py-2 text-xs font-bold text-[#0B2545]">
                <Users className="h-4 w-4 text-amber-600" />
                {teacher.stats.totalStudentsTaught} Students Taught
              </div>
            </div>
          </div>
        </div>

        {/* Courses by this Teacher */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
            Courses Taught by {teacher.fullName}
          </h2>
          {teacher.courses.length === 0 ? (
            <p className="text-sm text-slate-600">No published courses assigned yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {teacher.courses.map((c) => {
                const cover = resolveMediaUrl(c.thumbnailUrl);
                return (
                <div
                  key={c.id}
                  className="rounded-3xl glass-panel overflow-hidden flex flex-col justify-between gap-4"
                >
                  {cover && (
                    <Link to={`/courses/${c.slug}`} className="block aspect-[16/8] bg-slate-200 overflow-hidden">
                      <img src={cover} alt={c.title} className="h-full w-full object-cover" />
                    </Link>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#2E8B00]">{c.code}</span>
                      <span className="text-slate-500">{c.assignmentRole}</span>
                    </div>
                    <Link
                      to={`/courses/${c.slug}`}
                      className="block font-display text-lg font-bold text-[#0B2545] hover:text-[#2E8B00]"
                    >
                      {c.title}
                    </Link>
                    {c.shortDescription && (
                      <p className="text-xs text-slate-600 line-clamp-2">{c.shortDescription}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/70">
                    <span className="font-display text-base font-extrabold text-[#0B2545]">
                      {formatCurrencyINR(c.basePrice, c.currency)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/courses/${c.slug}`}
                        className="rounded-xl glass-pill px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                      >
                        Details
                      </Link>
                      <a
                        href={getCourseBuyRedirectUrl(c.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-[#2E8B00] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Buy <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
