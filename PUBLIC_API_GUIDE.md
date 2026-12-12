# Saampark Institute — Public Website API Guide

Complete integration guide and exact response reference for consuming Saampark Institute's unauthenticated, read-only public APIs from `https://saampark.com` (or any marketing website / Next.js / React frontend).

---

## 1. Base URL, Headers & Conventions

- **Production Base URL:** `https://apiedu.saampark.com/api/v1/public`
- **Authentication:** None required (all endpoints are public, read-only `GET` routes).
- **CORS Policy:** Open read-only CORS (`Access-Control-Allow-Origin: *`, `credentials: false`, methods `GET, HEAD, OPTIONS`). Do **not** pass `credentials: 'include'` when calling `/api/v1/public/*`.
- **Caching:**
  - All catalog, teacher, announcement, and schedule endpoints send `Cache-Control: public, max-age=60, stale-while-revalidate=120`.
  - Certificate verification sends `Cache-Control: no-store` so revocations reflect immediately.
- **Course Cover Images:**
  - Course objects return `thumbnailUrl` as a relative path (e.g. `/api/v1/courses/covers/cover_123.webp`).
  - Prefix with `https://apiedu.saampark.com` to build the full `<img src="..." />` URL.
  - The cover image stream sends `Cross-Origin-Resource-Policy: cross-origin` and `Cache-Control: public, max-age=86400`.

### Standard Success Envelope

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {},
  "meta": null
}
```

Paginated list endpoints populate `meta`:

```json
{
  "page": 1,
  "limit": 12,
  "total": 24,
  "totalPages": 2
}
```

### Standard Error Envelope

```json
{
  "success": false,
  "message": "Published course not found.",
  "code": "RESOURCE_NOT_FOUND",
  "errors": null
}
```

### Security & Privacy Guarantees

- Only `PUBLISHED` courses, `ACTIVE` teachers, `ACTIVE` categories, and `GENERAL` announcements (`publishAt <= now`) are returned.
- Zero PII or internal secrets are exposed: never returns `email`, `phone`, `passwordHash`, `revenueSharePercent`, `upiId`, `storageKey`, or Jitsi `providerRoomId`/join tokens.

---

## 2. Quick Endpoint Index

| # | Method | Endpoint | Use Case |
| :-: | :--- | :--- | :--- |
| 1 | `GET` | `/api/v1/public/overview` | Homepage hero counters, institute metadata, accepted payment methods |
| 2 | `GET` | `/api/v1/public/categories` | Category filter pills / navigation menu |
| 3 | `GET` | `/api/v1/public/courses` | Courses catalog grid with search, filter, sort & pagination |
| 4 | `GET` | `/api/v1/public/courses/:slugOrId` | Complete course landing page |
| 5 | `GET` | `/api/v1/public/courses/:slugOrId/curriculum` | Course curriculum & syllabus accordion tab |
| 6 | `GET` | `/api/v1/public/courses/:slugOrId/payment-methods` | Course fee plans, installment breakdown, GST & payment modes |
| 7 | `GET` | `/api/v1/public/teachers` | Faculty / mentors directory page |
| 8 | `GET` | `/api/v1/public/teachers/:teacherIdOrCode` | Individual teacher profile page |
| 9 | `GET` | `/api/v1/public/announcements` | Public notice board / latest updates |
| 10 | `GET` | `/api/v1/public/live-schedule` | Upcoming live sessions calendar preview |
| 11 | `GET` | `/api/v1/public/certificates/verify/:certificateNumber` | Public certificate verification widget |

---

## 3. Detailed Endpoints & Sample Responses

### 3.1 Institute Overview & Live Stats

`GET /api/v1/public/overview`

Returns institute profile metadata, live platform counts from MySQL, and all supported payment methods.

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/overview
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public institute overview retrieved successfully",
  "data": {
    "institute": {
      "name": "Saampark Institute Private Limited",
      "shortName": "Saampark Institute",
      "defaultCurrency": "INR",
      "defaultTimezone": "Asia/Kolkata",
      "state": "West Bengal",
      "sacCode": "999293"
    },
    "stats": {
      "publishedCoursesCount": 14,
      "activeCategoriesCount": 5,
      "activeTeachersCount": 12,
      "totalEnrollmentsCount": 486,
      "certificatesIssuedCount": 192,
      "upcomingLiveClassesCount": 18
    },
    "paymentMethods": {
      "gateway": "RAZORPAY",
      "currency": "INR",
      "checkoutReady": true,
      "methods": [
        {
          "code": "UPI",
          "label": "UPI (Instant Pay)",
          "provider": "RAZORPAY",
          "supportedModes": ["GPay", "PhonePe", "Paytm", "BHIM", "UPI QR / ID"],
          "instantActivation": true,
          "description": "Zero-fee instant UPI payment with immediate course activation."
        },
        {
          "code": "CARD",
          "label": "Credit & Debit Cards",
          "provider": "RAZORPAY",
          "supportedModes": ["Visa", "Mastercard", "RuPay", "Maestro"],
          "instantActivation": true,
          "description": "All major domestic and international credit and debit cards supported."
        },
        {
          "code": "NETBANKING",
          "label": "NetBanking",
          "provider": "RAZORPAY",
          "supportedModes": ["SBI", "HDFC", "ICICI", "Axis", "Kotak", "50+ Indian Banks"],
          "instantActivation": true,
          "description": "Direct online bank transfer across all major Indian banks."
        },
        {
          "code": "WALLET",
          "label": "Digital Wallets",
          "provider": "RAZORPAY",
          "supportedModes": ["Paytm", "PhonePe", "Amazon Pay", "Mobikwik", "Freecharge"],
          "instantActivation": true,
          "description": "Pay quickly using supported Indian digital wallets."
        },
        {
          "code": "EMI",
          "label": "Card EMI & Installment Plans",
          "provider": "RAZORPAY",
          "supportedModes": ["Course Installment Plans", "Bank Credit Card EMI"],
          "instantActivation": true,
          "description": "Split course fees into institute installment plans or eligible bank card EMIs."
        },
        {
          "code": "INSTITUTE_WALLET",
          "label": "Saampark Referral Wallet Credits",
          "provider": "WALLET",
          "supportedModes": ["Referral Rewards Balance"],
          "instantActivation": true,
          "description": "Apply earned Saampark referral wallet credits toward course enrollment fees."
        }
      ]
    }
  },
  "meta": null
}
```

---

### 3.2 Active Course Categories

`GET /api/v1/public/categories`

Lists all active categories sorted alphabetically, including the live count of `PUBLISHED` courses in each category.

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/categories
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public course categories retrieved successfully",
  "data": [
    {
      "id": "2c8d3f2a-11ab-4d32-9b19-1234567890ab",
      "name": "Computer Science & AI",
      "slug": "computer-science-ai",
      "description": "Programming, machine learning, and systems engineering cohorts.",
      "publishedCoursesCount": 6
    },
    {
      "id": "5f9e7a10-22bc-4e45-8c20-abcdef123456",
      "name": "Physics & Applied Sciences",
      "slug": "physics-applied-sciences",
      "description": "Core physics, wave mechanics, and competitive exam preparation.",
      "publishedCoursesCount": 4
    }
  ],
  "meta": null
}
```

---

### 3.3 Published Courses Catalog

`GET /api/v1/public/courses`

Lists `PUBLISHED` courses with search, category/level/language/installment filters, sorting, and pagination.

**Query Parameters**

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `category` | string | — | Filter by category `slug` or category `id` (UUID) |
| `level` | string | — | Exact level filter (e.g. `BEGINNER`, `INTERMEDIATE`, `ADVANCED`) |
| `language` | string | — | Exact language filter (e.g. `English`, `Hindi`, `Bengali`) |
| `search` | string | — | Substring match across course `title`, `code`, and `shortDescription` |
| `hasInstallments` | boolean (`"true"`) | — | Only return courses that have at least one active `INSTALLMENT` plan |
| `sort` | string | `newest` | `newest`, `price_asc`, `price_desc`, `popular`, `title_asc` |
| `page` | integer | `1` | Page number (1–500) |
| `limit` | integer | `12` | Results per page (1–50) |

**Sample Request**
```bash
curl -s "https://apiedu.saampark.com/api/v1/public/courses?category=physics-applied-sciences&hasInstallments=true&sort=popular&page=1&limit=12"
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Published courses retrieved successfully",
  "data": [
    {
      "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
      "code": "PHYS-401",
      "title": "Quantum Physics & Wave Mechanics",
      "slug": "quantum-physics-wave-mechanics",
      "shortDescription": "Master wave-particle duality, Schrodinger equations, and quantum operators with live interactive classes.",
      "thumbnailUrl": "/api/v1/courses/covers/phys401_cover.webp",
      "level": "ADVANCED",
      "language": "English",
      "basePrice": "12000.00",
      "currency": "INR",
      "minAttendancePercent": 75,
      "minPassMarksPercent": 50,
      "publishedAt": "2026-11-15T06:30:00.000Z",
      "category": {
        "id": "5f9e7a10-22bc-4e45-8c20-abcdef123456",
        "name": "Physics & Applied Sciences",
        "slug": "physics-applied-sciences"
      },
      "teachers": [
        {
          "id": "a1b2c3d4-e5f6-47a8-9b0c-112233445566",
          "fullName": "Dr. Arindam Bose",
          "avatarUrl": "https://apiedu.saampark.com/avatars/arindam.jpg",
          "assignmentRole": "PRIMARY",
          "teacherCode": "TCH-1001",
          "qualification": "Ph.D. in Theoretical Physics, IIT Kharagpur",
          "specialization": "Quantum Mechanics & Optics"
        }
      ],
      "paymentPlansSummary": {
        "count": 2,
        "hasInstallmentPlan": true,
        "maxInstallments": 3,
        "startingFromAmount": "4000.00",
        "plans": [
          {
            "id": "11111111-2222-4333-8444-555555555555",
            "name": "One-Time Full Fee",
            "planType": "FULL",
            "installmentCount": 1,
            "totalAmount": "12000.00",
            "currency": "INR"
          },
          {
            "id": "66666666-7777-4888-8999-000000000000",
            "name": "3-Month Easy Installment",
            "planType": "INSTALLMENT",
            "installmentCount": 3,
            "totalAmount": "12000.00",
            "currency": "INR"
          }
        ]
      },
      "stats": {
        "sectionCount": 6,
        "lessonCount": 34,
        "previewLessonCount": 3,
        "totalDurationSeconds": 61200,
        "subjectCount": 2,
        "enrolledStudentsCount": 84
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 3.4 Full Public Course Details

`GET /api/v1/public/courses/:slugOrId`

Accepts a course **slug** (`quantum-physics-wave-mechanics`), **UUID**, or **course code** (`PHYS-401`). Returns everything needed to render a full public course landing page. Returns `404` if the course does not exist or is not `PUBLISHED`.

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/courses/quantum-physics-wave-mechanics
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public course details retrieved successfully",
  "data": {
    "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
    "code": "PHYS-401",
    "title": "Quantum Physics & Wave Mechanics",
    "slug": "quantum-physics-wave-mechanics",
    "shortDescription": "Master wave-particle duality, Schrodinger equations, and quantum operators with live interactive classes.",
    "description": "A comprehensive 12-week live cohort covering wave mechanics, Hilbert spaces, perturbation theory, and problem-solving labs.",
    "thumbnailUrl": "/api/v1/courses/covers/phys401_cover.webp",
    "level": "ADVANCED",
    "language": "English",
    "basePrice": "12000.00",
    "currency": "INR",
    "taxBreakdown": {
      "sacCode": "999293",
      "gstRatePercent": 18,
      "taxableValue": "10169.49",
      "gstAmount": "1830.51",
      "totalAmount": "12000.00",
      "currency": "INR",
      "instituteState": "West Bengal",
      "pricingMode": "GST_INCLUSIVE"
    },
    "certificationCriteria": {
      "minAttendancePercent": 75,
      "minPassMarksPercent": 50,
      "verifiableCertificate": true
    },
    "publishedAt": "2026-11-15T06:30:00.000Z",
    "category": {
      "id": "5f9e7a10-22bc-4e45-8c20-abcdef123456",
      "name": "Physics & Applied Sciences",
      "slug": "physics-applied-sciences",
      "description": "Core physics, wave mechanics, and competitive exam preparation."
    },
    "teachers": [
      {
        "id": "a1b2c3d4-e5f6-47a8-9b0c-112233445566",
        "fullName": "Dr. Arindam Bose",
        "avatarUrl": "https://apiedu.saampark.com/avatars/arindam.jpg",
        "assignmentRole": "PRIMARY",
        "teacherCode": "TCH-1001",
        "qualification": "Ph.D. in Theoretical Physics, IIT Kharagpur",
        "specialization": "Quantum Mechanics & Optics",
        "biography": "14+ years of teaching and research experience in quantum physics and mathematical modeling."
      }
    ],
    "curriculum": {
      "totalSections": 1,
      "totalLessons": 2,
      "previewLessonsCount": 1,
      "totalDurationSeconds": 5400,
      "sections": [
        {
          "id": "sec-1111-2222-4333-8444-555555555555",
          "title": "Module 1: Foundations of Wave Mechanics",
          "description": "Historical experiments and de Broglie matter waves.",
          "sortOrder": 1,
          "lessonCount": 2,
          "durationSeconds": 5400,
          "lessons": [
            {
              "id": "les-1111-2222-4333-8444-555555555555",
              "title": "Introduction to Wave-Particle Duality",
              "contentType": "VIDEO",
              "durationSeconds": 2400,
              "sortOrder": 1,
              "isPreview": true
            },
            {
              "id": "les-2222-3333-4444-8555-666666666666",
              "title": "Time-Independent Schrodinger Equation",
              "contentType": "LIVE_SESSION",
              "durationSeconds": 3000,
              "sortOrder": 2,
              "isPreview": false
            }
          ]
        }
      ]
    },
    "syllabus": [
      {
        "id": "sub-1111-2222-4333-8444-555555555555",
        "name": "Quantum Mechanics I",
        "code": "QM-101",
        "description": "Core formalism and 1D potentials.",
        "syllabus": "Wave functions, operators, infinite square well, harmonic oscillator.",
        "chapters": [
          {
            "id": "ch-1111-2222-4333-8444-555555555555",
            "title": "Chapter 1: Wave Functions & Probability Density",
            "description": "Normalization and expectation values.",
            "sortOrder": 1,
            "topics": [
              {
                "id": "top-1111-2222-4333-8444-555555555555",
                "title": "Born Statistical Interpretation",
                "learningObjectives": "Compute probability densities and normalize wave functions."
              }
            ]
          }
        ]
      }
    ],
    "paymentOptions": {
      "plans": [
        {
          "id": "66666666-7777-4888-8999-000000000000",
          "name": "3-Month Easy Installment",
          "planType": "INSTALLMENT",
          "installmentCount": 3,
          "totalAmount": "12000.00",
          "currency": "INR",
          "gracePeriodDays": 5,
          "taxBreakdown": {
            "sacCode": "999293",
            "gstRatePercent": 18,
            "taxableValue": "10169.49",
            "gstAmount": "1830.51",
            "totalAmount": "12000.00",
            "currency": "INR",
            "instituteState": "West Bengal",
            "pricingMode": "GST_INCLUSIVE"
          },
          "installmentBreakdown": [
            {
              "sequenceNumber": 1,
              "amount": "4000.00",
              "dueDescription": "Due at enrollment (unlocks immediate course access)"
            },
            {
              "sequenceNumber": 2,
              "amount": "4000.00",
              "dueDescription": "Due 30 days after enrollment"
            },
            {
              "sequenceNumber": 3,
              "amount": "4000.00",
              "dueDescription": "Due 60 days after enrollment"
            }
          ]
        }
      ],
      "supportedMethods": {
        "gateway": "RAZORPAY",
        "currency": "INR",
        "checkoutReady": true,
        "methods": [
          {
            "code": "UPI",
            "label": "UPI (Instant Pay)",
            "provider": "RAZORPAY",
            "supportedModes": ["GPay", "PhonePe", "Paytm", "BHIM", "UPI QR / ID"],
            "instantActivation": true,
            "description": "Zero-fee instant UPI payment with immediate course activation."
          }
        ]
      }
    },
    "upcomingLiveClasses": [
      {
        "id": "lc-1111-2222-4333-8444-555555555555",
        "title": "Live Problem Solving: Tunneling & Potential Barriers",
        "description": "Worked numerical examples and Q&A.",
        "batchLabel": "Evening Batch A",
        "scheduledStartAt": "2026-12-12T13:30:00.000Z",
        "scheduledEndAt": "2026-12-12T15:00:00.000Z",
        "status": "SCHEDULED",
        "subject": {
          "id": "sub-1111-2222-4333-8444-555555555555",
          "name": "Quantum Mechanics I",
          "code": "QM-101"
        },
        "teacherName": "Dr. Arindam Bose"
      }
    ],
    "stats": {
      "sectionCount": 1,
      "lessonCount": 2,
      "previewLessonCount": 1,
      "totalDurationSeconds": 5400,
      "subjectCount": 1,
      "studyMaterialsCount": 18,
      "examsCount": 4,
      "assignmentsCount": 8,
      "enrolledStudentsCount": 84,
      "upcomingLiveClassesCount": 1
    }
  },
  "meta": null
}
```

---

### 3.5 Course Curriculum & Syllabus Only

`GET /api/v1/public/courses/:slugOrId/curriculum`

Lightweight endpoint returning course header, ordered `curriculum` (`sections` → `lessons`), and `syllabus` (`subjects` → `chapters` → `topics`).

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/courses/PHYS-401/curriculum
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public course curriculum retrieved successfully",
  "data": {
    "course": {
      "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
      "code": "PHYS-401",
      "title": "Quantum Physics & Wave Mechanics",
      "slug": "quantum-physics-wave-mechanics",
      "level": "ADVANCED",
      "language": "English"
    },
    "curriculum": {
      "totalSections": 1,
      "totalLessons": 2,
      "previewLessonsCount": 1,
      "totalDurationSeconds": 5400,
      "sections": [
        {
          "id": "sec-1111-2222-4333-8444-555555555555",
          "title": "Module 1: Foundations of Wave Mechanics",
          "description": "Historical experiments and de Broglie matter waves.",
          "sortOrder": 1,
          "lessonCount": 2,
          "durationSeconds": 5400,
          "lessons": [
            {
              "id": "les-1111-2222-4333-8444-555555555555",
              "title": "Introduction to Wave-Particle Duality",
              "contentType": "VIDEO",
              "durationSeconds": 2400,
              "sortOrder": 1,
              "isPreview": true
            }
          ]
        }
      ]
    },
    "syllabus": [
      {
        "id": "sub-1111-2222-4333-8444-555555555555",
        "name": "Quantum Mechanics I",
        "code": "QM-101",
        "description": "Core formalism and 1D potentials.",
        "syllabus": "Wave functions, operators, infinite square well, harmonic oscillator.",
        "chapters": [
          {
            "id": "ch-1111-2222-4333-8444-555555555555",
            "title": "Chapter 1: Wave Functions & Probability Density",
            "description": "Normalization and expectation values.",
            "sortOrder": 1,
            "topics": [
              {
                "id": "top-1111-2222-4333-8444-555555555555",
                "title": "Born Statistical Interpretation",
                "learningObjectives": "Compute probability densities and normalize wave functions."
              }
            ]
          }
        ]
      }
    ]
  },
  "meta": null
}
```

---

### 3.6 Course Payment Plans, GST & Payment Methods

`GET /api/v1/public/courses/:slugOrId/payment-methods`

Returns all active `FULL` and `INSTALLMENT` plans with exact paise-accurate installment breakdowns (any rounding remainder is assigned to installment #1), GST breakdown (`SAC 999293`, 18% GST inclusive), and supported Razorpay + Institute Wallet payment methods.

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/courses/quantum-physics-wave-mechanics/payment-methods
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public course payment plans and methods retrieved successfully",
  "data": {
    "course": {
      "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
      "code": "PHYS-401",
      "title": "Quantum Physics & Wave Mechanics",
      "slug": "quantum-physics-wave-mechanics",
      "basePrice": "10000.00",
      "currency": "INR"
    },
    "baseTaxBreakdown": {
      "sacCode": "999293",
      "gstRatePercent": 18,
      "taxableValue": "8474.58",
      "gstAmount": "1525.42",
      "totalAmount": "10000.00",
      "currency": "INR",
      "instituteState": "West Bengal",
      "pricingMode": "GST_INCLUSIVE"
    },
    "paymentPlans": [
      {
        "id": "11111111-2222-4333-8444-555555555555",
        "name": "One-Time Full Payment",
        "planType": "FULL",
        "installmentCount": 1,
        "totalAmount": "10000.00",
        "currency": "INR",
        "gracePeriodDays": 5,
        "taxBreakdown": {
          "sacCode": "999293",
          "gstRatePercent": 18,
          "taxableValue": "8474.58",
          "gstAmount": "1525.42",
          "totalAmount": "10000.00",
          "currency": "INR",
          "instituteState": "West Bengal",
          "pricingMode": "GST_INCLUSIVE"
        },
        "installmentBreakdown": [
          {
            "sequenceNumber": 1,
            "amount": "10000.00",
            "dueDescription": "Due at enrollment (unlocks immediate course access)"
          }
        ]
      },
      {
        "id": "66666666-7777-4888-8999-000000000000",
        "name": "3-Installment Flexible Plan",
        "planType": "INSTALLMENT",
        "installmentCount": 3,
        "totalAmount": "10000.00",
        "currency": "INR",
        "gracePeriodDays": 5,
        "taxBreakdown": {
          "sacCode": "999293",
          "gstRatePercent": 18,
          "taxableValue": "8474.58",
          "gstAmount": "1525.42",
          "totalAmount": "10000.00",
          "currency": "INR",
          "instituteState": "West Bengal",
          "pricingMode": "GST_INCLUSIVE"
        },
        "installmentBreakdown": [
          {
            "sequenceNumber": 1,
            "amount": "3333.34",
            "dueDescription": "Due at enrollment (unlocks immediate course access)"
          },
          {
            "sequenceNumber": 2,
            "amount": "3333.33",
            "dueDescription": "Due 30 days after enrollment"
          },
          {
            "sequenceNumber": 3,
            "amount": "3333.33",
            "dueDescription": "Due 60 days after enrollment"
          }
        ]
      }
    ],
    "supportedPaymentMethods": {
      "gateway": "RAZORPAY",
      "currency": "INR",
      "checkoutReady": true,
      "methods": [
        {
          "code": "UPI",
          "label": "UPI (Instant Pay)",
          "provider": "RAZORPAY",
          "supportedModes": ["GPay", "PhonePe", "Paytm", "BHIM", "UPI QR / ID"],
          "instantActivation": true,
          "description": "Zero-fee instant UPI payment with immediate course activation."
        },
        {
          "code": "CARD",
          "label": "Credit & Debit Cards",
          "provider": "RAZORPAY",
          "supportedModes": ["Visa", "Mastercard", "RuPay", "Maestro"],
          "instantActivation": true,
          "description": "All major domestic and international credit and debit cards supported."
        },
        {
          "code": "NETBANKING",
          "label": "NetBanking",
          "provider": "RAZORPAY",
          "supportedModes": ["SBI", "HDFC", "ICICI", "Axis", "Kotak", "50+ Indian Banks"],
          "instantActivation": true,
          "description": "Direct online bank transfer across all major Indian banks."
        },
        {
          "code": "WALLET",
          "label": "Digital Wallets",
          "provider": "RAZORPAY",
          "supportedModes": ["Paytm", "PhonePe", "Amazon Pay", "Mobikwik", "Freecharge"],
          "instantActivation": true,
          "description": "Pay quickly using supported Indian digital wallets."
        },
        {
          "code": "EMI",
          "label": "Card EMI & Installment Plans",
          "provider": "RAZORPAY",
          "supportedModes": ["Course Installment Plans", "Bank Credit Card EMI"],
          "instantActivation": true,
          "description": "Split course fees into institute installment plans or eligible bank card EMIs."
        },
        {
          "code": "INSTITUTE_WALLET",
          "label": "Saampark Referral Wallet Credits",
          "provider": "WALLET",
          "supportedModes": ["Referral Rewards Balance"],
          "instantActivation": true,
          "description": "Apply earned Saampark referral wallet credits toward course enrollment fees."
        }
      ]
    }
  },
  "meta": null
}
```

---

### 3.7 Public Faculty / Teachers Directory

`GET /api/v1/public/teachers`

Lists `ACTIVE` teachers sorted alphabetically with strictly sanitized public fields and their active `PUBLISHED` courses.

**Query Parameters**

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `search` | string | — | Matches `fullName`, `specialization`, or `qualification` |
| `specialization` | string | — | Filters by specialization substring |
| `page` | integer | `1` | Page number (1–500) |
| `limit` | integer | `12` | Results per page (1–50) |

**Sample Request**
```bash
curl -s "https://apiedu.saampark.com/api/v1/public/teachers?page=1&limit=12"
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public faculty directory retrieved successfully",
  "data": [
    {
      "id": "a1b2c3d4-e5f6-47a8-9b0c-112233445566",
      "fullName": "Dr. Arindam Bose",
      "avatarUrl": "https://apiedu.saampark.com/avatars/arindam.jpg",
      "teacherCode": "TCH-1001",
      "qualification": "Ph.D. in Theoretical Physics, IIT Kharagpur",
      "specialization": "Quantum Mechanics & Optics",
      "biography": "14+ years of teaching and research experience in quantum physics and mathematical modeling.",
      "publishedCoursesCount": 2,
      "courses": [
        {
          "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
          "code": "PHYS-401",
          "title": "Quantum Physics & Wave Mechanics",
          "slug": "quantum-physics-wave-mechanics",
          "thumbnailUrl": "/api/v1/courses/covers/phys401_cover.webp",
          "level": "ADVANCED",
          "language": "English",
          "basePrice": "12000.00",
          "currency": "INR",
          "assignmentRole": "PRIMARY"
        }
      ]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 3.8 Individual Public Teacher Profile

`GET /api/v1/public/teachers/:teacherIdOrCode`

Accepts either the teacher's **User UUID** or their **`teacherCode`** (e.g. `TCH-1001`).

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/teachers/TCH-1001
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public teacher profile retrieved successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-47a8-9b0c-112233445566",
    "fullName": "Dr. Arindam Bose",
    "avatarUrl": "https://apiedu.saampark.com/avatars/arindam.jpg",
    "teacherCode": "TCH-1001",
    "qualification": "Ph.D. in Theoretical Physics, IIT Kharagpur",
    "specialization": "Quantum Mechanics & Optics",
    "biography": "14+ years of teaching and research experience in quantum physics and mathematical modeling.",
    "stats": {
      "publishedCoursesCount": 1,
      "totalStudentsTaught": 84
    },
    "courses": [
      {
        "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
        "code": "PHYS-401",
        "title": "Quantum Physics & Wave Mechanics",
        "slug": "quantum-physics-wave-mechanics",
        "shortDescription": "Master wave-particle duality, Schrodinger equations, and quantum operators with live interactive classes.",
        "thumbnailUrl": "/api/v1/courses/covers/phys401_cover.webp",
        "level": "ADVANCED",
        "language": "English",
        "basePrice": "12000.00",
        "currency": "INR",
        "assignmentRole": "PRIMARY",
        "category": {
          "id": "5f9e7a10-22bc-4e45-8c20-abcdef123456",
          "name": "Physics & Applied Sciences",
          "slug": "physics-applied-sciences"
        },
        "sectionCount": 6,
        "enrolledStudentsCount": 84
      }
    ]
  },
  "meta": null
}
```

---

### 3.9 Public Announcements & Notices

`GET /api/v1/public/announcements`

Lists institute-wide (`scope = GENERAL`) announcements whose `publishAt <= now`, ordered newest first.

**Query Parameters:** `page` (default `1`, max `200`), `limit` (default `10`, max `50`).

**Sample Request**
```bash
curl -s "https://apiedu.saampark.com/api/v1/public/announcements?page=1&limit=5"
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Public announcements retrieved successfully",
  "data": [
    {
      "id": "ann-1111-2222-4333-8444-555555555555",
      "title": "Winter 2027 Scholarship & Admission Window Open",
      "body": "Applications for Winter 2027 live cohorts are now open. Early-bird installment plans are available across all published courses.",
      "priority": "HIGH",
      "publishAt": "2026-12-09T04:30:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 5,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 3.10 Upcoming Public Live Class Schedule

`GET /api/v1/public/live-schedule`

Returns upcoming `SCHEDULED` or `LIVE` sessions across `PUBLISHED` courses (`scheduledEndAt >= now`). Strictly excludes room IDs, providers, join tokens, and attendance codes.

**Query Parameters:**
- `courseId`: Optional course UUID or course `slug`
- `limit`: Max items to return (default `10`, max `30`)

**Sample Request**
```bash
curl -s "https://apiedu.saampark.com/api/v1/public/live-schedule?limit=5"
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Upcoming public live schedule retrieved successfully",
  "data": [
    {
      "id": "lc-1111-2222-4333-8444-555555555555",
      "title": "Live Problem Solving: Tunneling & Potential Barriers",
      "description": "Worked numerical examples and Q&A.",
      "batchLabel": "Evening Batch A",
      "scheduledStartAt": "2026-12-12T13:30:00.000Z",
      "scheduledEndAt": "2026-12-12T15:00:00.000Z",
      "status": "SCHEDULED",
      "course": {
        "id": "9f2a1d80-6c1b-4c21-a88b-889900112233",
        "code": "PHYS-401",
        "title": "Quantum Physics & Wave Mechanics",
        "slug": "quantum-physics-wave-mechanics"
      },
      "subject": {
        "id": "sub-1111-2222-4333-8444-555555555555",
        "name": "Quantum Mechanics I",
        "code": "QM-101"
      },
      "teacherName": "Dr. Arindam Bose"
    }
  ],
  "meta": null
}
```

---

### 3.11 Public Certificate Verification

`GET /api/v1/public/certificates/verify/:certificateNumber`

Verifies a certificate's authenticity by its certificate number (case-insensitive). Returns `404` if no matching certificate exists.

**Sample Request**
```bash
curl -s https://apiedu.saampark.com/api/v1/public/certificates/verify/CERT-ARGON-2026-PHYS-401-A1B2C3
```

**Sample Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Certificate verification lookup completed",
  "data": {
    "valid": true,
    "certificateNumber": "CERT-ARGON-2026-PHYS-401-A1B2C3",
    "status": "ISSUED",
    "studentName": "Sarah Sen",
    "studentCode": "STU-2026-0042",
    "courseCode": "PHYS-401",
    "courseTitle": "Quantum Physics & Wave Mechanics",
    "courseLevel": "ADVANCED",
    "minAttendancePercent": "75",
    "minPassMarksPercent": "50",
    "publicVerificationPath": "/verify-certificate?code=CERT-ARGON-2026-PHYS-401-A1B2C3",
    "issuedAt": "2026-12-01T10:15:00.000Z",
    "revokedAt": null,
    "revocationReason": null
  },
  "meta": null
}
```

---

## 4. Quick Frontend Fetch Example (Next.js / React)

```ts
const PUBLIC_API_ORIGIN = 'https://apiedu.saampark.com';

export async function fetchPublicCourses(params?: {
  category?: string;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'title_asc';
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  if (params?.sort) qs.set('sort', params.sort);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));

  const res = await fetch(
    `${PUBLIC_API_ORIGIN}/api/v1/public/courses${qs.toString() ? `?${qs}` : ''}`,
    { method: 'GET' } // Do NOT set credentials: 'include'
  );

  if (!res.ok) throw new Error(`Failed to fetch courses (${res.status})`);
  return res.json();
}

export function resolveCoverImageUrl(thumbnailUrl: string | null): string | null {
  if (!thumbnailUrl) return null;
  if (thumbnailUrl.startsWith('http://') || thumbnailUrl.startsWith('https://')) {
    return thumbnailUrl;
  }
  return `${PUBLIC_API_ORIGIN}${thumbnailUrl}`;
}
```
