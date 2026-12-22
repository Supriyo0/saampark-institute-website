import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  BookOpen,
  BookUser,
  CalendarClock,
  ChevronDown,
  GraduationCap,
  Home,
  LogIn,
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
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const loginRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (loginRef.current && !loginRef.current.contains(e.target as Node)) {
        setLoginMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
              src="/saampark-logo.png"
              alt="Saampark Institute"
              className="h-10 w-auto sm:h-11 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
            />
            <div className="leading-tight text-center">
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

          {/* Desktop Single Login Button with Portal Menu */}
          <div ref={loginRef} className="hidden lg:block relative shrink-0">
            <button
              type="button"
              onClick={() => setLoginMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133C6E] px-4 py-1.5 text-xs xl:text-sm font-semibold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5 xl:h-4 xl:w-4 text-emerald-300" />
              Login
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  loginMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {loginMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl glass-panel-strong p-1.5 shadow-2xl space-y-1 z-50">
                <a
                  href={LMS_ROUTES.studentLogin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#0B2545] hover:bg-white/80 transition"
                >
                  <GraduationCap className="h-4 w-4 text-[#2E8B00]" />
                  Student Login
                </a>
                <a
                  href={LMS_ROUTES.teacherLogin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#0B2545] hover:bg-white/80 transition"
                >
                  <BookUser className="h-4 w-4 text-[#0B2545]" />
                  Teacher Login
                </a>
              </div>
            )}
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

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setLoginMenuOpen((prev) => !prev)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#133C6E] py-2.5 text-sm font-semibold text-white shadow-sm"
              >
                <LogIn className="h-4 w-4 text-emerald-300" />
                Login
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    loginMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {loginMenuOpen && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a
                    href={LMS_ROUTES.studentLogin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl glass-pill py-2 text-xs font-bold text-[#0B2545]"
                  >
                    <GraduationCap className="h-4 w-4 text-[#2E8B00]" />
                    Student
                  </a>
                  <a
                    href={LMS_ROUTES.teacherLogin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl glass-pill py-2 text-xs font-bold text-[#0B2545]"
                  >
                    <BookUser className="h-4 w-4 text-[#0B2545]" />
                    Teacher
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
