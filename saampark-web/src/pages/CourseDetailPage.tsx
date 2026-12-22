import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Layers,
  PlayCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  formatCurrencyINR,
  formatDuration,
  getCourseBuyRedirectUrl,
  LMS_ROUTES,
  publicApi,
  resolveMediaUrl,
} from '../api/publicApi';
import { ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { PublicCourseDetail } from '../types/api';

export function CourseDetailPage() {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const [course, setCourse] = useState<PublicCourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'curriculum' | 'syllabus'>('curriculum');
  const [openSectionId, setOpenSectionId] = useState<string | null>(null);

  const loadCourse = useCallback(async () => {
    if (!slugOrId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getCourseBySlugOrId(slugOrId);
      setCourse(res.data);
      if (res.data.curriculum?.sections?.length > 0) {
        setOpenSectionId(res.data.curriculum.sections[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course details.');
    } finally {
      setLoading(false);
    }
  }, [slugOrId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  if (loading) {
    return (
      <div className="px-3 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <LoadingCards count={3} />
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="px-3 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Courses
          </Link>
          <ErrorBanner message={error || 'Course not found.'} onRetry={loadCourse} />
        </div>
      </div>
    );
  }

  const coverUrl = resolveMediaUrl(course.thumbnailUrl);
  const buyUrl = getCourseBuyRedirectUrl(course.slug);

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545] hover:text-[#2E8B00] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          All Published Courses
        </Link>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Hero Summary Card */}
            <div className="rounded-3xl glass-panel overflow-hidden">
              {coverUrl && (
                <div className="aspect-[16/8] w-full bg-slate-200 overflow-hidden">
                  <img
                    src={coverUrl}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {course.category && (
                    <span className="rounded-full bg-[#0B2545] px-3 py-1 text-xs font-bold text-white">
                      {course.category.name}
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    {course.code}
                  </span>
                  <span className="rounded-full bg-white/80 border border-white px-3 py-1 text-xs font-semibold text-slate-700">
                    {course.level} • {course.language}
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
                  {course.title}
                </h1>

                {course.shortDescription && (
                  <p className="text-base font-medium text-slate-700">
                    {course.shortDescription}
                  </p>
                )}

                {course.description && (
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {course.description}
                  </p>
                )}

                {/* Course Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    {
                      label: 'Lessons',
                      value: course.stats.lessonCount,
                      icon: Layers,
                    },
                    {
                      label: 'Total Duration',
                      value: formatDuration(course.stats.totalDurationSeconds),
                      icon: Clock,
                    },
                    {
                      label: 'Enrolled',
                      value: course.stats.enrolledStudentsCount,
                      icon: Users,
                    },
                    {
                      label: 'Exams & Tasks',
                      value: course.stats.examsCount + course.stats.assignmentsCount,
                      icon: BookOpen,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="rounded-2xl bg-white/70 border border-white p-3"
                      >
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Icon className="h-3.5 w-3.5 text-[#2E8B00]" />
                          {item.label}
                        </div>
                        <p className="font-display text-base font-bold text-[#0B2545] mt-0.5">
                          {item.value}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Certification Criteria */}
            <div className="rounded-3xl glass-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Award className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B2545]">
                    Certification Criteria
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Minimum {course.certificationCriteria.minAttendancePercent}% attendance &amp;{' '}
                    {course.certificationCriteria.minPassMarksPercent}% passing score required.
                  </p>
                </div>
              </div>
              {course.certificationCriteria.verifiableCertificate && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Publicly Verifiable
                </span>
              )}
            </div>

            {/* Curriculum & Syllabus Tabs */}
            <div className="rounded-3xl glass-panel p-5 sm:p-8 space-y-5">
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 border-b border-white/70 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('curriculum')}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-center transition ${
                    activeTab === 'curriculum'
                      ? 'bg-[#0B2545] text-white'
                      : 'glass-pill text-slate-700'
                  }`}
                >
                  Curriculum ({course.curriculum.totalSections})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('syllabus')}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-center transition ${
                    activeTab === 'syllabus'
                      ? 'bg-[#0B2545] text-white'
                      : 'glass-pill text-slate-700'
                  }`}
                >
                  Syllabus ({course.syllabus.length})
                </button>
              </div>

              {activeTab === 'curriculum' ? (
                course.curriculum.sections.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Curriculum sections will be published shortly.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {course.curriculum.sections.map((section) => {
                      const isOpen = openSectionId === section.id;
                      return (
                        <div
                          key={section.id}
                          className="rounded-2xl bg-white/70 border border-white overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setOpenSectionId(isOpen ? null : section.id)}
                            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                          >
                            <div>
                              <h3 className="font-display text-sm font-bold text-[#0B2545]">
                                {section.title}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {section.lessonCount} lessons • {formatDuration(section.durationSeconds)}
                              </p>
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 text-slate-500 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isOpen && (
                            <div className="px-4 pb-4 space-y-2 border-t border-slate-100 pt-2">
                              {section.lessons.map((lesson) => (
                                <div
                                  key={lesson.id}
                                  className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <PlayCircle className="h-4 w-4 text-[#2E8B00] shrink-0" />
                                    <span className="font-medium text-[#0B2545] truncate">
                                      {lesson.title}
                                    </span>
                                    {lesson.isPreview && (
                                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 shrink-0">
                                        Preview
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-slate-500 shrink-0">
                                    {formatDuration(lesson.durationSeconds)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : course.syllabus.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Detailed subject syllabus is not listed yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {course.syllabus.map((subject) => (
                    <div
                      key={subject.id}
                      className="rounded-2xl bg-white/70 border border-white p-4 space-y-3"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#2E8B00]">{subject.code}</span>
                        <h3 className="font-display text-base font-bold text-[#0B2545]">
                          {subject.name}
                        </h3>
                        {subject.description && (
                          <p className="text-xs text-slate-600 mt-0.5">{subject.description}</p>
                        )}
                      </div>
                      {subject.chapters.map((chapter) => (
                        <div key={chapter.id} className="pl-3 border-l-2 border-emerald-300 space-y-1">
                          <p className="text-xs font-bold text-[#0B2545]">{chapter.title}</p>
                          {chapter.topics.length > 0 && (
                            <ul className="list-disc pl-4 text-xs text-slate-600 space-y-0.5">
                              {chapter.topics.map((topic) => (
                                <li key={topic.id}>{topic.title}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Teachers */}
            {course.teachers.length > 0 && (
              <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
                  Course Faculty
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {course.teachers.map((teacher) => {
                    const avatar = resolveMediaUrl(teacher.avatarUrl);
                    return (
                    <Link
                      key={teacher.id}
                      to={`/teachers/${encodeURIComponent(teacher.teacherCode || teacher.id)}`}
                      className="rounded-2xl bg-white/75 border border-white p-4 flex items-start gap-3 hover:bg-white transition"
                    >
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={teacher.fullName}
                          className="h-12 w-12 rounded-2xl object-cover shrink-0 bg-slate-200"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-2xl bg-[#0B2545] text-white flex items-center justify-center font-display font-bold shrink-0">
                          {teacher.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#0B2545]">
                          {teacher.fullName}
                        </p>
                        <p className="text-xs font-semibold text-[#2E8B00]">
                          {teacher.specialization || teacher.assignmentRole}
                        </p>
                        {teacher.qualification && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {teacher.qualification}
                          </p>
                        )}
                      </div>
                    </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Upcoming Live Classes */}
            {course.upcomingLiveClasses.length > 0 && (
              <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-[#2E8B00]" />
                  <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
                    Upcoming Live Sessions
                  </h2>
                </div>
                <div className="space-y-2.5">
                  {course.upcomingLiveClasses.map((lc) => (
                    <div
                      key={lc.id}
                      className="rounded-2xl bg-white/75 border border-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-display text-sm font-bold text-[#0B2545]">{lc.title}</p>
                        <p className="text-xs text-slate-600">
                          {lc.batchLabel} {lc.teacherName ? `• ${lc.teacherName}` : ''}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#2E8B00]">
                        {new Date(lc.scheduledStartAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Enrollment & Payment Plans Sidebar */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-3xl glass-panel-strong p-6 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
                  Course Fee ({course.taxBreakdown.pricingMode.replace('_', ' ')})
                </span>
                <p className="font-display text-3xl font-extrabold text-[#0B2545] mt-1">
                  {formatCurrencyINR(course.basePrice, course.currency)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Includes {course.taxBreakdown.gstRatePercent}% GST (
                  {formatCurrencyINR(course.taxBreakdown.gstAmount, course.currency)}) • SAC{' '}
                  {course.taxBreakdown.sacCode}
                </p>
              </div>

              {/* Redirect to panel.saamparkinstitute.com */}
              <div className="space-y-2.5">
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2E8B00] to-[#52B700] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:brightness-105 transition"
                >
                  Buy / Enroll Now
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={LMS_ROUTES.studentLogin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl glass-pill px-4 py-2.5 text-xs font-bold text-[#0B2545] hover:bg-white transition"
                >
                  <GraduationCap className="h-4 w-4 text-[#2E8B00]" />
                  Already Registered? Student Login
                </a>
                <p className="text-[11px] text-center text-slate-500">
                  Redirects securely to <span className="font-semibold">panel.saamparkinstitute.com</span> for checkout &amp; instant access.
                </p>
              </div>

              {/* Payment Plans Breakdown */}
              {course.paymentOptions.plans.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-white/80">
                  <h3 className="font-display text-sm font-bold text-[#0B2545]">
                    Available Payment Plans
                  </h3>
                  {course.paymentOptions.plans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-2xl bg-white/75 border border-white p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold text-[#0B2545]">
                          {plan.name}
                        </span>
                        <span className="rounded-full bg-[#0B2545]/10 px-2 py-0.5 text-[10px] font-bold text-[#0B2545]">
                          {plan.planType}
                        </span>
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-600">
                        {plan.installmentBreakdown.map((inst) => (
                          <li key={inst.sequenceNumber} className="flex justify-between gap-2">
                            <span>#{inst.sequenceNumber} — {inst.dueDescription}</span>
                            <span className="font-bold text-[#0B2545] shrink-0">
                              {formatCurrencyINR(inst.amount, plan.currency)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-slate-600 pt-2 border-t border-white/80">
                <ShieldCheck className="h-4 w-4 text-[#2E8B00] shrink-0" />
                <span>
                  {course.paymentOptions.supportedMethods.gateway} UPI, Cards, NetBanking &amp; Wallets accepted.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
