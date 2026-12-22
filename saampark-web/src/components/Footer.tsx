import { Link, NavLink } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  Home,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LMS_ROUTES } from '../api/publicApi';
import type { OverviewData } from '../types/api';

interface FooterProps {
  overview: OverviewData | null;
}

export function Footer({ overview }: FooterProps) {
  const instituteName = overview?.institute.name || 'Saampark Institute Private Limited';
  const state = overview?.institute.state || 'West Bengal';
  const sacCode = overview?.institute.sacCode || '999293';

  return (
    <>
      <footer className="mt-12 sm:mt-16 px-3 pb-24 lg:pb-8 sm:px-6">
        <div className="mx-auto max-w-7xl relative overflow-hidden rounded-3xl glass-navy text-white p-5 sm:p-10">
          {/* Subtle ambient glow inside glass footer */}
          <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />

          <div className="relative z-10 grid gap-7 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-3.5">
                <div className="relative flex items-center justify-center shrink-0 p-1">
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.58)_0%,rgba(255,255,255,0.16)_52%,transparent_75%)]" />
                  <img
                    src="/saampark-logo.png"
                    alt="Saampark Institute"
                    className="relative h-16 w-auto object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                  />
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight">
                    Saampark Institute
                  </p>
                  <p className="text-xs text-emerald-300 font-semibold">
                    Live Interactive Learning Hub
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
                {instituteName} — structured live cohorts, verifiable certificates, and transparent GST-inclusive fee plans.
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/12 backdrop-blur-md px-3 py-1.5 text-xs text-slate-100 border border-white/20">
                <MapPin className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span>{state}, India • SAC {sacCode}</span>
              </div>
            </div>

            {/* Public Navigation + LMS Portals (2-column on mobile for compact perfection) */}
            <div className="grid grid-cols-2 gap-6 md:contents">
              <div>
                <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 mb-3">
                  Explore
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                  <li>
                    <Link to="/courses" className="hover:text-white transition">
                      Published Courses
                    </Link>
                  </li>
                  <li>
                    <Link to="/teachers" className="hover:text-white transition">
                      Faculty Directory
                    </Link>
                  </li>
                  <li>
                    <Link to="/live-schedule" className="hover:text-white transition">
                      Live Schedule
                    </Link>
                  </li>
                  <li>
                    <Link to="/announcements" className="hover:text-white transition">
                      Notice Board
                    </Link>
                  </li>
                  <li>
                    <Link to="/verify-certificate" className="hover:text-white transition">
                      Verify Certificate
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 mb-3">
                  LMS Portals
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                  <li>
                    <a
                      href={LMS_ROUTES.studentLogin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-white transition"
                    >
                      Student Portal <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={LMS_ROUTES.teacherLogin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-white transition"
                    >
                      Teacher Portal <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={LMS_ROUTES.supportLogin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-white transition"
                    >
                      Support Desk <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={LMS_ROUTES.adminLogin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-white transition"
                    >
                      Admin Portal <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Enroll CTA */}
            <div className="rounded-2xl bg-white/12 backdrop-blur-lg border border-white/20 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
                  <ShieldCheck className="h-4 w-4" />
                  {overview?.paymentMethods?.gateway || 'RAZORPAY'} Checkout Ready
                </div>
                <h4 className="font-display text-sm sm:text-base font-bold">
                  Ready to join a live cohort?
                </h4>
                <p className="text-xs text-slate-200/85 mt-1 leading-relaxed">
                  Register on panel.saamparkinstitute.com for instant activation via UPI, Cards, NetBanking, or Installments.
                </p>
              </div>
              <a
                href={LMS_ROUTES.studentRegister}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E8B00] to-[#52B700] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-900/30 hover:brightness-110 transition"
              >
                Enroll / Register Now
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="relative z-10 mt-7 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-300 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {instituteName}. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Liquid Glass Bottom Dock */}
      <div className="lg:hidden fixed bottom-2.5 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-md rounded-2xl glass-panel-strong px-2.5 py-2 flex items-center justify-between gap-1 shadow-2xl">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                isActive ? 'bg-[#0B2545] text-white' : 'text-[#0B2545]'
              }`
            }
          >
            <Home className="h-4 w-4" />
            Home
          </NavLink>
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                isActive ? 'bg-[#0B2545] text-white' : 'text-[#0B2545]'
              }`
            }
          >
            <BookOpen className="h-4 w-4" />
            Courses
          </NavLink>
          <NavLink
            to="/teachers"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                isActive ? 'bg-[#0B2545] text-white' : 'text-[#0B2545]'
              }`
            }
          >
            <Users className="h-4 w-4" />
            Faculty
          </NavLink>
          <NavLink
            to="/verify-certificate"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                isActive ? 'bg-[#0B2545] text-white' : 'text-[#0B2545]'
              }`
            }
          >
            <Award className="h-4 w-4" />
            Verify
          </NavLink>
          <a
            href={LMS_ROUTES.studentRegister}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#2E8B00] to-[#52B700] px-3 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/25 shrink-0"
          >
            Enroll <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </>
  );
}
