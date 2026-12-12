import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  BookOpen,
  BookUser,
  CalendarClock,
  GraduationCap,
  Home,
  Megaphone,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { LMS_ROUTES } from '../api/publicApi';

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/teachers', label: 'Teachers', icon: Users },
  { to: '/live-schedule', label: 'Live Classes', icon: CalendarClock },
  { to: '/announcements', label: 'Notices', icon: Megaphone },
  { to: '/verify-certificate', label: 'Verify Cert', icon: Award },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-3 pt-2 sm:px-6">
      <nav className="mx-auto max-w-7xl rounded-2xl glass-panel-strong px-3.5 py-1.5 sm:px-5 sm:py-2">
        <div className="flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <img
              src="/logo.png"
              alt="Saampark Institute"
              className="h-10 w-auto sm:h-11 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className="block font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0B2545]">
                SAAMPARK
              </span>
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2E8B00]">
                Institute
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-2.5 xl:px-3 py-1.5 rounded-xl text-xs xl:text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#0B2545] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70 hover:text-[#0B2545]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <a
              href={LMS_ROUTES.studentLogin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl glass-pill px-3 py-1.5 text-xs xl:text-sm font-semibold text-[#0B2545] hover:bg-white transition whitespace-nowrap"
            >
              <GraduationCap className="h-3.5 w-3.5 xl:h-4 xl:w-4 text-[#2E8B00]" />
              Student Login
            </a>
            <a
              href={LMS_ROUTES.teacherLogin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133C6E] px-3 py-1.5 text-xs xl:text-sm font-semibold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap"
            >
              <BookUser className="h-3.5 w-3.5 xl:h-4 xl:w-4 text-emerald-300" />
              Teacher Login
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center rounded-xl glass-pill p-2 text-[#0B2545] active:scale-95 transition"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-white/70 space-y-1.5 pb-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#0B2545] text-white'
                        : 'text-slate-700 hover:bg-white/70'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}

            <div className="pt-2 grid grid-cols-2 gap-2">
              <a
                href={LMS_ROUTES.studentLogin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl glass-pill py-2.5 text-xs sm:text-sm font-semibold text-[#0B2545]"
              >
                <GraduationCap className="h-4 w-4 text-[#2E8B00]" />
                Student Login
              </a>
              <a
                href={LMS_ROUTES.teacherLogin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133C6E] py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm"
              >
                <BookUser className="h-4 w-4 text-emerald-300" />
                Teacher Login
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
