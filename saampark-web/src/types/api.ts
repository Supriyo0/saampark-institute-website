export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta: ApiMeta | null;
}

export interface PaymentMethodItem {
  code: string;
  label: string;
  provider: string;
  supportedModes: string[] | string;
  instantActivation: boolean;
  description: string;
}

export interface SupportedPaymentMethods {
  gateway: string;
  currency: string;
  checkoutReady: boolean;
  methods: PaymentMethodItem[];
}

export interface OverviewData {
  institute: {
    name: string;
    shortName: string;
    defaultCurrency: string;
    defaultTimezone: string;
    state: string;
    sacCode: string;
  };
  stats: {
    publishedCoursesCount: number;
    activeCategoriesCount: number;
    activeTeachersCount: number;
    totalEnrollmentsCount: number;
    certificatesIssuedCount: number;
    upcomingLiveClassesCount: number;
  };
  paymentMethods: SupportedPaymentMethods;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  publishedCoursesCount: number;
}

export interface PublicTeacherSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  assignmentRole: string;
  teacherCode: string;
  qualification: string | null;
  specialization: string | null;
  biography?: string | null;
}

export interface PaymentPlanSummaryItem {
  id: string;
  name: string;
  planType: 'FULL' | 'INSTALLMENT' | string;
  installmentCount: number;
  totalAmount: string;
  currency: string;
}

export interface PublicCourseListItem {
  id: string;
  code: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  thumbnailUrl: string | null;
  level: string;
  language: string;
  basePrice: string;
  currency: string;
  minAttendancePercent: number;
  minPassMarksPercent: number;
  publishedAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  teachers: PublicTeacherSummary[];
  paymentPlansSummary: {
    count: number;
    hasInstallmentPlan: boolean;
    maxInstallments: number;
    startingFromAmount: string;
    plans: PaymentPlanSummaryItem[];
  };
  stats: {
    sectionCount: number;
    lessonCount: number;
    previewLessonCount: number;
    totalDurationSeconds: number;
    subjectCount: number;
    enrolledStudentsCount: number;
  };
}

export interface TaxBreakdown {
  sacCode: string;
  gstRatePercent: number;
  taxableValue: string;
  gstAmount: string;
  totalAmount: string;
  currency: string;
  instituteState: string;
  pricingMode: string;
}

export interface InstallmentItem {
  sequenceNumber: number;
  amount: string;
  dueDescription: string;
}

export interface DetailedPaymentPlan {
  id: string;
  name: string;
  planType: 'FULL' | 'INSTALLMENT' | string;
  installmentCount: number;
  totalAmount: string;
  currency: string;
  gracePeriodDays: number;
  taxBreakdown: TaxBreakdown;
  installmentBreakdown: InstallmentItem[];
}

export interface CurriculumLesson {
  id: string;
  title: string;
  contentType: string;
  durationSeconds: number;
  sortOrder: number;
  isPreview: boolean;
}

export interface CurriculumSection {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  lessonCount: number;
  durationSeconds: number;
  lessons: CurriculumLesson[];
}

export interface SyllabusTopic {
  id: string;
  title: string;
  learningObjectives: string | null;
}

export interface SyllabusChapter {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  topics: SyllabusTopic[];
}

export interface SyllabusSubject {
  id: string;
  name: string;
  code: string;
  description: string | null;
  syllabus: string | null;
  chapters: SyllabusChapter[];
}

export interface LiveClassItem {
  id: string;
  title: string;
  description: string | null;
  batchLabel: string | null;
  scheduledStartAt: string;
  scheduledEndAt: string;
  status: 'SCHEDULED' | 'LIVE' | string;
  course?: {
    id: string;
    code: string;
    title: string;
    slug: string;
  };
  subject: {
    id: string;
    name: string;
    code: string;
  } | null;
  teacherName: string | null;
}

export interface PublicCourseDetail {
  id: string;
  code: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  level: string;
  language: string;
  basePrice: string;
  currency: string;
  taxBreakdown: TaxBreakdown;
  certificationCriteria: {
    minAttendancePercent: number;
    minPassMarksPercent: number;
    verifiableCertificate: boolean;
  };
  publishedAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
  } | null;
  teachers: PublicTeacherSummary[];
  curriculum: {
    totalSections: number;
    totalLessons: number;
    previewLessonsCount: number;
    totalDurationSeconds: number;
    sections: CurriculumSection[];
  };
  syllabus: SyllabusSubject[];
  paymentOptions: {
    plans: DetailedPaymentPlan[];
    supportedMethods: SupportedPaymentMethods;
  };
  upcomingLiveClasses: LiveClassItem[];
  stats: {
    sectionCount: number;
    lessonCount: number;
    previewLessonCount: number;
    totalDurationSeconds: number;
    subjectCount: number;
    studyMaterialsCount: number;
    examsCount: number;
    assignmentsCount: number;
    enrolledStudentsCount: number;
    upcomingLiveClassesCount: number;
  };
}

export interface CoursePaymentMethodsResponse {
  course: {
    id: string;
    code: string;
    title: string;
    slug: string;
    basePrice: string;
    currency: string;
  };
  baseTaxBreakdown: TaxBreakdown;
  paymentPlans: DetailedPaymentPlan[];
  supportedPaymentMethods: SupportedPaymentMethods;
}

export interface PublicTeacherCourse {
  id: string;
  code: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  thumbnailUrl: string | null;
  level: string;
  language: string;
  basePrice: string;
  currency: string;
  assignmentRole: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  sectionCount?: number;
  enrolledStudentsCount?: number;
}

export interface PublicTeacherDirectoryItem {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  teacherCode: string;
  qualification: string | null;
  specialization: string | null;
  biography: string | null;
  publishedCoursesCount: number;
  courses: PublicTeacherCourse[];
}

export interface PublicTeacherProfile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  teacherCode: string;
  qualification: string | null;
  specialization: string | null;
  biography: string | null;
  stats: {
    publishedCoursesCount: number;
    totalStudentsTaught: number;
  };
  courses: PublicTeacherCourse[];
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  body: string;
  priority: 'HIGH' | 'NORMAL' | 'LOW' | string;
  publishAt: string;
}

export interface CertificateVerificationData {
  valid: boolean;
  certificateNumber: string;
  status: 'ISSUED' | 'REVOKED' | string;
  studentName: string;
  studentCode: string;
  courseCode: string;
  courseTitle: string;
  courseLevel: string;
  minAttendancePercent: string | number;
  minPassMarksPercent: string | number;
  publicVerificationPath: string;
  issuedAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
}
