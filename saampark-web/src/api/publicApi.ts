import type {
  ApiResponse,
  CertificateVerificationData,
  CoursePaymentMethodsResponse,
  LiveClassItem,
  OverviewData,
  PublicAnnouncement,
  PublicCategory,
  PublicCourseDetail,
  PublicCourseListItem,
  PublicTeacherDirectoryItem,
  PublicTeacherProfile,
} from '../types/api';

export const PUBLIC_API_ORIGIN = 'https://api.saamparkinstitute.com';
export const PUBLIC_API_BASE = `${PUBLIC_API_ORIGIN}/api/v1/public`;
export const LMS_PORTAL_ORIGIN = 'https://panel.saamparkinstitute.com';

export const LMS_ROUTES = {
  studentLogin: `${LMS_PORTAL_ORIGIN}/student/login`,
  studentRegister: `${LMS_PORTAL_ORIGIN}/student/login?tab=REGISTER`,
  teacherLogin: `${LMS_PORTAL_ORIGIN}/teacher/login`,
  supportLogin: `${LMS_PORTAL_ORIGIN}/support/login`,
  adminLogin: `${LMS_PORTAL_ORIGIN}/admin/login`,
};

export function getCourseBuyRedirectUrl(courseSlug?: string): string {
  if (!courseSlug) return LMS_ROUTES.studentRegister;
  const qs = new URLSearchParams({
    tab: 'REGISTER',
    course: courseSlug,
  });
  return `${LMS_PORTAL_ORIGIN}/student/login?${qs.toString()}`;
}

export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return `${PUBLIC_API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function formatCurrencyINR(amount: string | number, currency = 'INR'): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (Number.isNaN(num)) return `${currency} ${amount}`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return 'Self-paced';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.round((seconds % 3600) / 60);
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

async function fetchPublic<T>(endpoint: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${PUBLIC_API_BASE}${endpoint}`, {
    method: 'GET',
    cache: 'no-store',
    // Open read-only CORS requires credentials NOT to be included
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || `API request failed (${response.status})`);
  }

  return payload;
}

export const publicApi = {
  getOverview: () => fetchPublic<OverviewData>('/overview'),

  getCategories: () => fetchPublic<PublicCategory[]>('/categories'),

  getCourses: (params?: {
    category?: string;
    level?: string;
    language?: string;
    search?: string;
    hasInstallments?: boolean;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'title_asc';
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.level) qs.set('level', params.level);
    if (params?.language) qs.set('language', params.language);
    if (params?.search) qs.set('search', params.search);
    if (params?.hasInstallments) qs.set('hasInstallments', 'true');
    if (params?.sort) qs.set('sort', params.sort);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return fetchPublic<PublicCourseListItem[]>(`/courses${query ? `?${query}` : ''}`);
  },

  getCourseBySlugOrId: (slugOrId: string) =>
    fetchPublic<PublicCourseDetail>(`/courses/${encodeURIComponent(slugOrId)}`),

  getCoursePaymentMethods: (slugOrId: string) =>
    fetchPublic<CoursePaymentMethodsResponse>(
      `/courses/${encodeURIComponent(slugOrId)}/payment-methods`
    ),

  getTeachers: (params?: {
    search?: string;
    specialization?: string;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.specialization) qs.set('specialization', params.specialization);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return fetchPublic<PublicTeacherDirectoryItem[]>(`/teachers${query ? `?${query}` : ''}`);
  },

  getTeacherByIdOrCode: (teacherIdOrCode: string) =>
    fetchPublic<PublicTeacherProfile>(`/teachers/${encodeURIComponent(teacherIdOrCode)}`),

  getAnnouncements: (params?: { page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return fetchPublic<PublicAnnouncement[]>(`/announcements${query ? `?${query}` : ''}`);
  },

  getLiveSchedule: (params?: { courseId?: string; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.courseId) qs.set('courseId', params.courseId);
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return fetchPublic<LiveClassItem[]>(`/live-schedule${query ? `?${query}` : ''}`);
  },

  verifyCertificate: (certificateNumber: string) =>
    fetchPublic<CertificateVerificationData>(
      `/certificates/verify/${encodeURIComponent(certificateNumber.trim())}`
    ),
};
