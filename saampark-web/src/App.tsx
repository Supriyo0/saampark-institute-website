import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { publicApi } from './api/publicApi';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { HomePage } from './pages/HomePage';
import { LiveSchedulePage } from './pages/LiveSchedulePage';
import { TeacherDetailPage } from './pages/TeacherDetailPage';
import { TeachersPage } from './pages/TeachersPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import type { OverviewData } from './types/api';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  const [overview, setOverview] = useState<OverviewData | null>(null);

  useEffect(() => {
    const loadOverview = () => {
      publicApi
        .getOverview()
        .then((res) => setOverview(res.data))
        .catch(() => {});
    };

    loadOverview();
    const interval = setInterval(loadOverview, 30000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') loadOverview();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="relative min-h-screen w-full overflow-x-clip flex flex-col">
        {/* Ambient iOS-style refracting mesh orbs behind Liquid Glass */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-28 -left-24 h-80 w-80 sm:h-[28rem] sm:w-[28rem] rounded-full bg-sky-400/35 blur-[80px]" />
          <div className="absolute top-24 -right-24 h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full bg-emerald-400/30 blur-[80px]" />
          <div className="absolute top-[48%] left-1/4 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-blue-500/20 blur-[90px]" />
          <div className="absolute bottom-10 right-1/5 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-amber-300/25 blur-[90px]" />
        </div>
        <Navbar />
        <main className="flex-1 w-full min-w-0">
          <Routes>
            <Route path="/" element={<HomePage overview={overview} />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:slugOrId" element={<CourseDetailPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/teachers/:teacherIdOrCode" element={<TeacherDetailPage />} />
            <Route path="/live-schedule" element={<LiveSchedulePage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
          </Routes>
        </main>
        <Footer overview={overview} />
      </div>
    </BrowserRouter>
  );
}

export default App;
