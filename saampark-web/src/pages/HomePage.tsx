import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileCheck2,
  GraduationCap,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { formatCurrencyINR, LMS_ROUTES, publicApi, resolveMediaUrl } from '../api/publicApi';
import { CourseCard } from '../components/CourseCard';
import { HeroSlider } from '../components/HeroSlider';
import { EmptyState, ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type {
  LiveClassItem,
  OverviewData,
  PublicAnnouncement,
  PublicCategory,
  PublicCourseListItem,
  PublicTeacherDirectoryItem,
} from '../types/api';

interface HomePageProps {
  overview: OverviewData | null;
}

const CATEGORY_THEMES = [
  {
    headerBg: 'from-blue-600 to-indigo-700',
    tint: 'bg-blue-50/70 border-blue-200/70',
    badge: 'bg-blue-100 text-blue-800',
  },
  {
    headerBg: 'from-emerald-600 to-green-700',
    tint: 'bg-emerald-50/70 border-emerald-200/70',
    badge: 'bg-emerald-100 text-emerald-800',
  },
  {
    headerBg: 'from-rose-600 to-red-700',
    tint: 'bg-rose-50/70 border-rose-200/70',
    badge: 'bg-rose-100 text-rose-800',
  },
  {
    headerBg: 'from-violet-600 to-purple-700',
    tint: 'bg-violet-50/70 border-violet-200/70',
    badge: 'bg-violet-100 text-violet-800',
  },
];

const FEATURES = [
  { icon: Video, label: 'Live Interactive Classes' },
  { icon: Users, label: 'Experienced Faculty' },
  { icon: FileCheck2, label: 'Regular Tests & Exams' },
  { icon: BookOpen, label: 'Structured Study Materials' },
  { icon: Award, label: 'Verifiable Certificates' },
];

export function HomePage({ overview }: HomePageProps) {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [courses, setCourses] = useState<PublicCourseListItem[]>([]);
  const [teachers, setTeachers] = useState<PublicTeacherDirectoryItem[]>([]);
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);
  const [liveSchedule, setLiveSchedule] = useState<LiveClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);

  const loadHomeData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [catRes, courseRes, teacherRes, annRes, liveRes] = await Promise.all([
        publicApi.getCategories(),
        publicApi.getCourses({ sort: 'popular', limit: 12 }),
        publicApi.getTeachers({ limit: 4 }),
        publicApi.getAnnouncements({ limit: 4 }),
        publicApi.getLiveSchedule({ limit: 4 }),
      ]);

      setCategories(catRes.data);
      setCourses(courseRes.data);
      setTeachers(teacherRes.data);
      setAnnouncements(annRes.data);
      setLiveSchedule(liveRes.data);
      if (catRes.data.length > 0) {
        setOpenCategoryId((prev) => prev ?? catRes.data[0].id);
      }
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Failed to load institute data.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData(false);
    const interval = setInterval(() => loadHomeData(true), 30000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') loadHomeData(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadHomeData]);

  return (
    <div className="space-y-8 sm:space-y-12 pb-6">
      {/* 1. Front Sliding Banner */}
      <HeroSlider />

      {/* 2. Feature Highlights Strip */}
      <section className="px-3 sm:px-6">
        <div className="mx-auto max-w-7xl w-full overflow-hidden rounded-2xl glass-panel px-2.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex overflow-x-auto no-scrollbar gap-2.5 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-3 snap-x">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.label}
                  className="snap-start shrink-0 min-w-[155px] sm:min-w-0 flex items-center gap-2.5 rounded-xl bg-white/60 px-3 py-2 border border-white/85"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B2545]/10 text-[#0B2545]">
                    <Icon className="h-4 w-4 text-[#2E8B00]" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#0B2545] leading-tight">
                    {feat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {error && (
        <div className="px-3 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <ErrorBanner message={error} onRetry={() => loadHomeData(false)} />
          </div>
        </div>
      )}

      {/* 3. Explore Categories & Subjects (Desktop Color Cards + Mobile Collapsible Accordions) */}
      <section className="px-3 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
                <Sparkles className="h-3.5 w-3.5" />
                Live Course Categories
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
                Explore Programs &amp; Courses
              </h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545] hover:text-[#2E8B00] transition"
            >
              View All Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingCards count={3} />
          ) : categories.length === 0 ? (
            <EmptyState
              title="No active categories yet"
              description="Published course categories will appear here automatically once available."
            />
          ) : (
            <>
              {/* Desktop Category Cards */}
              <div className="hidden md:grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat, idx) => {
                  const theme = CATEGORY_THEMES[idx % CATEGORY_THEMES.length];
                  const catCourses = courses.filter((c) => c.category?.id === cat.id);
                  return (
                    <div
                      key={cat.id}
                      className="rounded-3xl glass-panel glass-hover overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className={`bg-gradient-to-r ${theme.headerBg} px-5 py-4 text-white flex items-center justify-between`}>
                          <div>
                            <h3 className="font-display text-lg font-bold">{cat.name}</h3>
                            <p className="text-xs text-white/85">
                              {cat.publishedCoursesCount} published{' '}
                              {cat.publishedCoursesCount === 1 ? 'course' : 'courses'}
                            </p>
                          </div>
                          <BookOpen className="h-6 w-6 text-white/80 shrink-0" />
                        </div>

                        <div className="p-5 space-y-3">
                          {cat.description && (
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {cat.description}
                            </p>
                          )}

                          {catCourses.length > 0 ? (
                            <ul className="space-y-2">
                              {catCourses.slice(0, 4).map((course) => (
                                <li key={course.id}>
                                  <Link
                                    to={`/courses/${course.slug}`}
                                    className="flex items-center justify-between gap-2 rounded-xl bg-white/65 hover:bg-white px-3 py-2 border border-white/80 text-sm transition"
                                  >
                                    <span className="font-semibold text-[#0B2545] truncate">
                                      {course.title}
                                    </span>
                                    <span className="shrink-0 text-xs font-bold text-[#2E8B00]">
                                      {formatCurrencyINR(course.basePrice, course.currency)}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs italic text-slate-500">
                              Browse catalog for upcoming courses in this category.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 pb-4">
                        <Link
                          to={`/courses?category=${encodeURIComponent(cat.slug)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2545] hover:text-[#2E8B00] transition"
                        >
                          Explore {cat.name}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Collapsible Accordion Cards (Matches circled mobile wireframe) */}
              <div className="md:hidden space-y-2.5">
                {categories.map((cat, idx) => {
                  const theme = CATEGORY_THEMES[idx % CATEGORY_THEMES.length];
                  const isOpen = openCategoryId === cat.id;
                  const catCourses = courses.filter((c) => c.category?.id === cat.id);

                  return (
                    <div
                      key={cat.id}
                      className="rounded-2xl glass-panel overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenCategoryId(isOpen ? null : cat.id)}
                        className={`w-full bg-gradient-to-r ${theme.headerBg} px-4 py-3.5 text-white flex items-center justify-between text-left`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen className="h-4 w-4 shrink-0" />
                          <span className="font-display text-sm font-bold truncate">
                            {cat.name}
                          </span>
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
                            {cat.publishedCoursesCount}
                          </span>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="p-3.5 space-y-2.5 bg-white/60">
                          {cat.description && (
                            <p className="text-xs text-slate-600">{cat.description}</p>
                          )}
                          {catCourses.length > 0 ? (
                            <div className="space-y-2">
                              {catCourses.map((course) => (
                                <Link
                                  key={course.id}
                                  to={`/courses/${course.slug}`}
                                  className="flex items-center justify-between gap-2 rounded-xl bg-white/85 px-3 py-2.5 border border-white text-xs shadow-sm"
                                >
                                  <div className="min-w-0">
                                    <p className="font-bold text-[#0B2545] truncate">
                                      {course.title}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      {course.code} • {course.level}
                                    </p>
                                  </div>
                                  <span className="shrink-0 font-bold text-[#2E8B00]">
                                    {formatCurrencyINR(course.basePrice, course.currency)}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500">
                              No published courses in this category yet.
                            </p>
                          )}
                          <Link
                            to={`/courses?category=${encodeURIComponent(cat.slug)}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B2545]"
                          >
                            View category <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Mobile Quick-Navigation List Rows (Matches circled mobile wireframe) */}
                <div className="pt-2 space-y-2">
                  {[
                    { to: '/live-schedule', label: 'Upcoming Live Batches', icon: Calendar },
                    { to: '/teachers', label: 'Our Teachers & Mentors', icon: Users },
                    { to: '/announcements', label: 'Notice Board', icon: Bell },
                    { to: '/verify-certificate', label: 'Verify Certificate', icon: Award },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <Link
                        key={row.to}
                        to={row.to}
                        className="flex items-center justify-between rounded-2xl glass-panel px-4 py-3 text-sm font-bold text-[#0B2545] active:scale-[0.99] transition"
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4 text-[#2E8B00]" />
                          {row.label}
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 4. Published Courses Grid */}
      <section className="px-3 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
                Enrolling Now
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
                Featured Published Courses
              </h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545] hover:text-[#2E8B00] transition"
            >
              Full Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingCards count={2} />
          ) : courses.length === 0 ? (
            <EmptyState
              title="No published courses available"
              description="Check back soon — published courses from Saampark Institute will appear here live."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. About Us + Upcoming Live Classes Split */}
      <section className="px-3 sm:px-6">
        <div className="mx-auto max-w-7xl grid gap-5 sm:gap-6 lg:grid-cols-12">
          {/* About Us Card */}
          <div className="lg:col-span-5 rounded-3xl glass-navy text-white p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300 border border-white/15">
                <Info className="h-3.5 w-3.5" />
                About Us
              </div>
              <h2 className="font-display text-2xl font-extrabold">
                {overview?.institute.name || 'Saampark Institute Private Limited'}
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Headquartered in {overview?.institute.state || 'West Bengal'}, Saampark Institute delivers live interactive cohorts, structured assessments, and verifiable certification with transparent GST-inclusive fee plans.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                to="/verify-certificate"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-amber-400 px-3 py-2.5 sm:px-4 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-300 transition whitespace-nowrap"
              >
                <Award className="h-4 w-4 shrink-0" />
                Verify Certificate
              </Link>
              <a
                href={LMS_ROUTES.studentLogin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-white/15 border border-white/25 px-3 py-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-white/25 transition whitespace-nowrap"
              >
                <GraduationCap className="h-4 w-4 text-emerald-300 shrink-0" />
                Student Portal
              </a>
            </div>
          </div>

          {/* Upcoming Live Batch / Schedule */}
          <div className="lg:col-span-7 rounded-3xl glass-panel p-5 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B2545]/10 text-[#0B2545]">
                  <Calendar className="h-5 w-5 text-[#2E8B00]" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
                    Upcoming Live Schedule
                  </h2>
                  <p className="text-xs text-slate-500">
                    Real-time sessions from published courses
                  </p>
                </div>
              </div>
              <Link
                to="/live-schedule"
                className="text-xs font-bold text-[#2E8B00] hover:underline"
              >
                View All
              </Link>
            </div>

            {liveSchedule.length === 0 ? (
              <div className="rounded-2xl bg-white/60 border border-white p-6 text-center text-sm text-slate-600">
                No upcoming live classes are scheduled right now. New batch timings will appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {liveSchedule.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white/70 border border-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === 'LIVE'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.batchLabel && (
                          <span className="text-xs font-semibold text-slate-500">
                            {item.batchLabel}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#0B2545]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {item.course?.title} {item.teacherName ? `• ${item.teacherName}` : ''}
                      </p>
                    </div>

                    <div className="shrink-0 text-xs font-semibold text-[#0B2545] flex items-center gap-1.5 bg-slate-100/80 rounded-xl px-3 py-2">
                      <Clock className="h-3.5 w-3.5 text-[#2E8B00]" />
                      {new Date(item.scheduledStartAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Our Teachers + Notice Board Split */}
      <section className="px-3 sm:px-6">
        <div className="mx-auto max-w-7xl grid gap-5 sm:gap-6 lg:grid-cols-12">
          {/* Teachers */}
          <div className="lg:col-span-7 rounded-3xl glass-panel p-5 sm:p-8 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B2545]">
                  Our Teachers
                </h2>
                <p className="text-xs text-slate-500">
                  Active faculty mentoring Saampark cohorts
                </p>
              </div>
              <Link
                to="/teachers"
                className="text-xs font-bold text-[#2E8B00] hover:underline"
              >
                All Faculty
              </Link>
            </div>

            {teachers.length === 0 ? (
              <p className="text-sm text-slate-600">No active teachers listed yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {teachers.map((teacher) => {
                  const avatar = resolveMediaUrl(teacher.avatarUrl);
                  return (
                  <Link
                    key={teacher.id}
                    to={`/teachers/${encodeURIComponent(teacher.teacherCode || teacher.id)}`}
                    className="rounded-2xl bg-white/75 hover:bg-white border border-white p-4 flex items-center gap-3.5 transition shadow-sm"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={teacher.fullName}
                        className="h-14 w-14 rounded-2xl object-cover shrink-0 bg-slate-200"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#0B2545] to-[#2E8B00] text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
                        {teacher.fullName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#0B2545] truncate">
                        {teacher.fullName}
                      </h3>
                      <p className="text-xs font-semibold text-[#2E8B00] truncate">
                        {teacher.specialization || teacher.teacherCode}
                      </p>
                      {teacher.qualification && (
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {teacher.qualification}
                        </p>
                      )}
                    </div>
                  </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notice Board */}
          <div className="lg:col-span-5 rounded-3xl glass-panel p-5 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-amber-500" />
                <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
                  Notice Board
                </h2>
              </div>
              <Link
                to="/announcements"
                className="text-xs font-bold text-[#2E8B00] hover:underline"
              >
                View All
              </Link>
            </div>

            {announcements.length === 0 ? (
              <div className="rounded-2xl bg-white/60 border border-white p-6 text-center text-sm text-slate-600">
                No public announcements posted at the moment.
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-2xl bg-white/75 border border-white p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          ann.priority === 'HIGH'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ann.priority}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(ann.publishAt).toLocaleDateString('en-IN', {
                          dateStyle: 'medium',
                        })}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#0B2545]">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{ann.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Live Stats Bar (from /overview) */}
      {overview && (
        <section className="px-3 sm:px-6">
          <div className="mx-auto max-w-7xl rounded-3xl glass-navy text-white p-4 sm:p-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {[
                {
                  label: 'Total Enrollments',
                  value: overview.stats.totalEnrollmentsCount,
                  icon: Users,
                },
                {
                  label: 'Published Courses',
                  value: overview.stats.publishedCoursesCount,
                  icon: BookOpen,
                },
                {
                  label: 'Active Faculty',
                  value: overview.stats.activeTeachersCount,
                  icon: GraduationCap,
                },
                {
                  label: 'Certificates Issued',
                  value: overview.stats.certificatesIssuedCount,
                  icon: Award,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white/10 border border-white/15 p-3.5 sm:p-0 sm:bg-transparent sm:border-0 flex flex-col sm:flex-row items-center text-center sm:text-left gap-2 sm:gap-3"
                  >
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-white/12 border border-white/20 shrink-0">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-amber-300" />
                    </div>
                    <div>
                      <p className="font-display text-xl sm:text-3xl font-extrabold">
                        {stat.value}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-200 font-medium">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. Accepted Payment Methods (from /overview) */}
      {overview?.paymentMethods?.methods && overview.paymentMethods.methods.length > 0 && (
        <section className="px-3 sm:px-6">
          <div className="mx-auto max-w-7xl rounded-3xl glass-panel p-5 sm:p-8 space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <CreditCard className="h-5 w-5 text-[#2E8B00]" />
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0B2545]">
                  Supported Payment Methods
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E8B00]">
                <ShieldCheck className="h-4 w-4" />
                Powered by {overview.paymentMethods.gateway} ({overview.paymentMethods.currency})
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
              {overview.paymentMethods.methods.map((method) => {
                const modes = Array.isArray(method.supportedModes)
                  ? method.supportedModes.join(', ')
                  : method.supportedModes;
                return (
                  <div
                    key={method.code}
                    className="rounded-2xl bg-white/70 border border-white p-3.5 sm:p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="font-display text-xs sm:text-sm font-bold text-[#0B2545] leading-snug">
                        {method.label}
                      </h3>
                      {method.instantActivation && (
                        <span className="rounded-full bg-emerald-100 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-800 shrink-0">
                          Instant
                        </span>
                      )}
                    </div>
                    <p className="hidden sm:block text-xs text-slate-600">{method.description}</p>
                    {modes && (
                      <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 line-clamp-2 pt-0.5">
                        {modes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
