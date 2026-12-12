import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Layers,
  Users,
} from 'lucide-react';
import {
  formatCurrencyINR,
  formatDuration,
  getCourseBuyRedirectUrl,
  resolveMediaUrl,
} from '../api/publicApi';
import type { PublicCourseListItem } from '../types/api';

interface CourseCardProps {
  course: PublicCourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  const coverUrl = resolveMediaUrl(course.thumbnailUrl);
  const primaryTeacher = course.teachers?.[0];
  const buyUrl = getCourseBuyRedirectUrl(course.slug);

  return (
    <article className="group rounded-3xl glass-panel glass-hover overflow-hidden flex flex-col justify-between">
      <div>
        {/* Thumbnail */}
        <Link to={`/courses/${course.slug}`} className="block relative aspect-[16/9] bg-slate-200/70 overflow-hidden">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={course.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#0B2545] to-[#2E8B00] text-white">
              <BookOpen className="h-10 w-10 opacity-80" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {course.category && (
              <span className="rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#0B2545] shadow-sm">
                {course.category.name}
              </span>
            )}
            <span className="rounded-full bg-[#0B2545]/85 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white">
              {course.level}
            </span>
          </div>
        </Link>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="text-[#2E8B00]">{course.code}</span>
            <span>{course.language}</span>
          </div>

          <Link to={`/courses/${course.slug}`} className="block">
            <h3 className="font-display text-lg font-bold text-[#0B2545] line-clamp-2 group-hover:text-[#2E8B00] transition-colors">
              {course.title}
            </h3>
          </Link>

          {course.shortDescription && (
            <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {course.shortDescription}
            </p>
          )}

          {primaryTeacher && (
            <p className="text-xs font-medium text-slate-600">
              Mentor: <span className="font-semibold text-[#0B2545]">{primaryTeacher.fullName}</span>
            </p>
          )}

          {/* Real API Stats */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5 text-[#2E8B00]" />
              {course.stats.lessonCount} lessons
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              {formatDuration(course.stats.totalDurationSeconds)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#0B2545]" />
              {course.stats.enrolledStudentsCount} enrolled
            </span>
          </div>
        </div>
      </div>

      {/* Footer Pricing & Actions */}
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 border-t border-white/70 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold text-[#0B2545]">
            {formatCurrencyINR(course.basePrice, course.currency)}
          </p>
          {course.paymentPlansSummary?.hasInstallmentPlan && (
            <p className="text-[11px] font-semibold text-[#2E8B00] truncate">
              From {formatCurrencyINR(course.paymentPlansSummary.startingFromAmount, course.currency)}/inst.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/courses/${course.slug}`}
            className="rounded-xl glass-pill px-3 py-2 text-xs font-bold text-[#0B2545] hover:bg-white transition"
          >
            Details
          </Link>
          <a
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#2E8B00] to-[#52B700] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105 transition"
          >
            Buy Now
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
