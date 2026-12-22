import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, GraduationCap, Sparkles } from 'lucide-react';
import { LMS_ROUTES } from '../api/publicApi';

interface BannerSlide {
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
}

const SLIDES: BannerSlide[] = [
  {
    badge: 'Saampark Institute • Live Cohorts',
    titlePrefix: 'Build Your Future With the Right ',
    titleHighlight: 'Guidance',
    subtitle:
      'Interactive live classes, structured syllabus, experienced faculty, and verifiable completion certificates.',
    imageUrl: '/banners/slide-1.jpg',
    imageAlt: 'Teacher presenting on a digital smartboard in a modern classroom',
  },
  {
    badge: 'Flexible Fee Plans • Instant Access',
    titlePrefix: 'Learn Without Limits With ',
    titleHighlight: 'Easy Installments',
    subtitle:
      'Transparent GST-inclusive pricing with Razorpay UPI, Cards, NetBanking, and flexible installment plans.',
    imageUrl: '/banners/slide-2.jpg',
    imageAlt: 'Students collaborating with a mentor in a digital learning lab',
  },
  {
    badge: 'Trusted Academic Excellence',
    titlePrefix: 'Concept Clarity & ',
    titleHighlight: 'Exam Readiness',
    subtitle:
      'Regular assessments, downloadable study materials, and live problem-solving sessions with expert mentors.',
    imageUrl: '/banners/slide-3.jpg',
    imageAlt: 'Professor explaining science concepts on an illuminated glass board',
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[active];

  return (
    <section className="px-3 pt-4 sm:px-6">
      <div className="mx-auto max-w-7xl relative overflow-hidden rounded-3xl bg-[#0B2545] text-white shadow-2xl border border-white/30">
        {/* Background Photo Layer */}
        {SLIDES.map((item, idx) => (
          <img
            key={item.imageUrl}
            src={item.imageUrl}
            alt={item.imageAlt}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              idx === active ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}

        {/* Liquid Glass Dark Navy Gradient Scrim for Crisp Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2545]/95 via-[#0B2545]/80 to-[#0B2545]/45 sm:via-[#0B2545]/75 sm:to-[#0B2545]/30" />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 px-5 py-9 sm:px-10 sm:py-14 lg:grid-cols-12 lg:py-16">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-emerald-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {slide.badge}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight drop-shadow-sm">
              {slide.titlePrefix}
              <span className="text-amber-300 underline decoration-emerald-400/80 decoration-4 underline-offset-4">
                {slide.titleHighlight}
              </span>
            </h1>

            <p className="max-w-xl text-xs sm:text-base text-slate-100 leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 pt-1">
              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] px-3 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-base font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:brightness-105 active:scale-[0.99] transition whitespace-nowrap"
              >
                Explore Courses
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              </Link>

              <a
                href={LMS_ROUTES.studentRegister}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 px-3 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-base font-semibold text-white hover:bg-white/25 transition whitespace-nowrap"
              >
                <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-300 shrink-0" />
                Enroll on LMS
              </a>
            </div>
          </div>

          {/* Right Liquid Glass Visual Card (Desktop & Tablet) */}
          <div className="hidden lg:flex lg:col-span-5 justify-center">
            <div className="w-full max-w-sm rounded-3xl bg-white/14 backdrop-blur-2xl border border-white/30 p-6 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center shrink-0 p-1">
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.58)_0%,rgba(255,255,255,0.16)_52%,transparent_75%)]" />
                  <img
                    src="/saampark-logo.png"
                    alt="Saampark Institute"
                    className="relative h-20 w-auto object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                  />
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    Saampark LMS
                  </p>
                  <p className="text-xs text-emerald-200">
                    panel.saamparkinstitute.com
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl bg-white/12 border border-white/20 p-3">
                  <p className="text-slate-200">Live Classes</p>
                  <p className="font-display text-sm font-bold text-white mt-0.5">
                    Interactive &amp; Recorded
                  </p>
                </div>
                <div className="rounded-2xl bg-white/12 border border-white/20 p-3">
                  <p className="text-slate-200">Certificates</p>
                  <p className="font-display text-sm font-bold text-amber-300 mt-0.5">
                    QR &amp; ID Verifiable
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="relative z-10 flex items-center justify-between px-5 pb-4 sm:px-10 sm:pb-5">
          <div className="flex items-center gap-2">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === active ? 'w-8 bg-amber-300' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              aria-label="Previous slide"
              className="rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 p-1.5 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
              aria-label="Next slide"
              className="rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 p-1.5 transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
