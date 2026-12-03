# Moringa Pure — Organic E-Commerce + Built-in MLM Platform

A production-ready full-stack Next.js 14 (App Router) e-commerce platform for organic Moringa products (powder, capsules, herbal tea, cold-pressed oil, dried leaves, and seeds) with a built-in Unilevel MLM partner & commission engine.

## Tech Stack
- **Framework**: Next.js 14+ (App Router), TypeScript (strict), React 18
- **Database**: MongoDB + Mongoose (cached serverless connection + ACID transaction support)
- **UI**: Tailwind CSS, shadcn/ui primitives, Framer Motion, Recharts, TanStack Table, TipTap rich text, Zustand, react-hot-toast
- **Auth & Security**: `jose` JWT (access + refresh in `httpOnly` cookies), `bcryptjs`, Edge `middleware.ts`, RBAC permissions map, Zod validation on every API route, in-memory sliding-window rate limiting, security headers
- **Payments**: Razorpay (checkout + HMAC signature + raw-body webhook + refunds) & Cash on Delivery + Wallet balance
- **Media, Email, Invoices**: Cloudinary, Nodemailer, `pdfkit` PDF tax invoices, `qrcode` referral QR generator

## Quick Start

1. **Install dependencies**
   ```bash
   cd moringa-store
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and set `MONGODB_URI`, JWT secrets, Razorpay, Cloudinary, SMTP, and `CRON_SECRET`.

3. **Seed database**
   ```bash
   npm run seed        # Creates roles, Super Admin, 6 categories, 16 moringa products, CMS, MLM plan & ranks
   npm run seed:mlm    # Optional: creates demo 4-level MLM network with sample paid orders & commissions
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

## Default Credentials (from seed)
- **Admin Portal** (`/admin/login`): `admin@moringapure.com` / `Admin@123456`
- **Demo MLM Partner** (`/login`): `leader@moringapure.com` / `Partner@123` (Referral Code: `MRGLEAD1`)

## Scripts
- `npm run dev` — Start Next.js dev server
- `npm run build` — Production build
- `npm run typecheck` — Strict TypeScript check
- `npm run lint` — ESLint check
- `npm test` — Run Vitest unit & service tests
- `npm run seed` — Seed store & admin data
- `npm run seed:mlm` — Seed demo MLM tree
- `npm run cron:payout` — Manually execute payout & rank recalculation cycle (or call `POST /api/cron/payout-cycle` with `Authorization: Bearer <CRON_SECRET>`)
