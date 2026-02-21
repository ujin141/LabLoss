# LabLoss

No signals. Only evidence. Structured investment research logs + analytics.

## Tech Stack
- **Framework:** Next.js 14 App Router
- **Database:** Supabase (Postgres) with RLS
- **Auth:** Supabase Auth
- **Styling:** Tailwind CSS
- **Billing:** Stripe
- **Deployment:** Vercel

## Setup Guide

### 1. Supabase Setup
1. Create a new Supabase project.
2. Go to SQL Editor and run the migration in `supabase/schema.sql`.
3. Go to Project Settings > API and get your URL and ANON Key.
4. Go to Project Settings > Database > Connection Pooling and get your direct connection string (if using Prisma, but we use supabase-js).

### 2. Environment Variables
Copy `.env.local.example` (or use the template below) to `.env.local`:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

BILLING_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_PRICE_ID_PRO_MONTHLY=price_...

SEO_INDEXING_ENABLED=true
SEO_DEFAULT_LOCALE=en
NEXT_PUBLIC_SITE_NAME=LabLoss
REVALIDATE_SECRET=your-secret-token
```

### 3. Stripe Setup
1. Create a Product "LabLoss Pro" and a recurring Price ($29/mo).
2. Set `STRIPE_PRICE_ID_PRO_MONTHLY` to that Price ID.
3. Configure Webhook endpoint to `https://your-domain.com/api/billing/webhook` and get the Signing Secret (`whsec_...`).
4. Enable events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.

### 4. Run Locally
```bash
npm install
npm run dev
```

### 5. Seed Data
1. Start the app.
2. Log in / Sign up (create a user).
3. Visit `http://localhost:3000/api/seed?secret=YOUR_SECRET_TOKEN` (replace with your `REVALIDATE_SECRET`).
   - This will populate 20 public logs owned by your user and initial site content.

### 6. Deploy to Vercel (lab-loss)

**방법 A: Vercel CLI로 기존 프로젝트에 배포 (권장)**

1. 로그인 (최초 1회):  
   `npx vercel login`
2. 프로젝트 폴더에서 기존 **lab-loss** 프로젝트에 연결:  
   `npx vercel link`  
   - 팀/개인 선택 후, 기존 프로젝트 **lab-loss** 선택 (또는 새로 생성).
3. 프로덕션 배포 (Vercel 서버에서 빌드):  
   `npx vercel --prod`  
   - 로컬 빌드가 멈추는 환경이라도, Vercel 원격 빌드로 배포 가능.

**방법 B: GitHub 연동 후 자동 배포**

1. LabLoss 코드만 담은 저장소를 GitHub에 푸시 (예: `github.com/ujin141/LabLoss`).
2. [Vercel 대시보드](https://vercel.com/lab-loss)에서 해당 저장소 Import.
3. **Environment Variables**에 `.env.local`과 동일한 값 설정 (Supabase, Stripe, `NEXT_PUBLIC_APP_URL` 등).
4. Deploy 후, 배포 URL을 `NEXT_PUBLIC_APP_URL` 및 Stripe Webhook URL에 반영.

## Features
- **Public Feed:** `/feed`
- **Dashboard:** `/dashboard` (Metrics, My Logs)
- **Analytics:** `/analytics` (Pro only)
- **Strategies:** `/strategies` (Programmatic SEO)
- **Assets:** `/assets` (Programmatic SEO)
- **Admin:** `/admin` (Manage Users, Logs, Reports, SEO)

## Admin Access
To make yourself an admin:
1. Sign up normally.
2. Go to Supabase Table Editor > `profiles`.
3. Find your user row and change `subscription_tier` to `'admin'`.
