# Steelcraft Corporate Website & API — Project Context & Architecture Reference (Context Memory / MCP)

> **File:** `PROJECT_CONTEXT.md`  
> **Last Updated:** 2026-11-20  
> **Purpose:** Serves as a persistent architectural reference and knowledge base for the Sanjana Steel Craft (Steelcraft Pvt. Ltd.) codebase. Prevents redundant scanning and re-analysis of the codebase in future agent turns or developer sessions.

---

## 1. Executive Summary & Business Intent

- **Brand / Company:** Steelcraft Pvt. Ltd. (Sanjana Steel Craft)
- **Domain:** Industrial steel manufacturing, precision structural fabrication, and project supply for infrastructure, construction, and engineering/EPC clients in India.
- **Application Type:** Full-stack web application consisting of a public corporate website, an interactive product catalogue, customer quote/contact enquiry workflows, and a protected role-based Admin Content Management System (CMS).
- **Core Objectives:**
  1. Showcase steel products, fabrication capabilities, and past projects.
  2. Capture high-intent leads via quote and contact forms with spam protection and email notifications.
  3. Provide an intuitive, secure back-office admin dashboard for managing products, projects, enquiry statuses, and editable page copy without redeploying code.

---

## 2. Technology Stack & Key Dependencies

### 2.1 Backend (`backend/`)
- **Runtime:** Node.js (ES Modules, `"type": "module"`)
- **Framework:** Express.js (`^4.21.2`)
- **Database Client:** `@supabase/supabase-js` (`^2.49.1`) connecting to PostgreSQL with Row-Level Security (RLS) enabled.
- **Authentication & Security:**
  - `bcryptjs` (`^2.4.3`): Password hashing for admin accounts (cost factor 12).
  - `jsonwebtoken` (`^9.0.2`): Signed stateless JWT tokens (8-hour default expiration).
  - `helmet` (`^8.0.0`): HTTP security headers.
  - `cors` (`^2.8.5`): Whitelisted origin control (`FRONTEND_ORIGIN`).
  - `express-rate-limit` (`^7.5.0`): Brute-force protection on `/api` (180 req / 15 min) and `/api/auth/login` (10 req / 15 min).
- **Validation:** `zod` (`^3.24.2`) for runtime schema parsing and error responses.
- **File Uploads & Media:**
  - `multer` (`^1.4.5-lts.1`): Memory storage buffer up to 12 MB.
  - `cloudinary` (`^2.5.1`): Cloud hosting for product/project images (JPG, PNG, WEBP) and technical catalogue PDFs (raw format).
- **Email Notifications:** `nodemailer` (`^6.10.0`) for dispatching instant email alerts on new customer enquiries.
- **Bot Detection:** Cloudflare Turnstile token verification (`https://challenges.cloudflare.com/turnstile/v0/siteverify`).

### 2.2 Frontend (`frontend/`)
- **Framework:** Next.js (`^15.2.0`, App Router) + React (`^19.0.0`) + TypeScript (`^5.7.3`).
- **Typography:** `next/font/google` Inter geometric sans-serif applied at root layout.
- **Design System & Theme:** Sanjana Steel Craft corporate design system adhering to the official Figma prototype (`https://www.figma.com/design/kF1elDbuagvNtVPNliSpql/Sanjana-Steel-Craft-%E2%80%94-Website-Prototype`):
  - Primary Plum: `#4B006E` (header, brand marks, primary headings, buttons)
  - Plum Dark: `#38054B` (footer, dark hero overlays, section headers)
  - Accent Gold / Amber: `#FFB800` (eyebrows, highlight spans, CTA buttons, active accents)
  - Gold Hover: `#F59E0B`
  - Deep Plum-Black Text (Ink): `#1A1025`
  - Body Text Slate (Muted): `#5A5266`
  - Surface Lavender (Lilac): `#F7F4FA`
  - Border Lavender: `#E8E2F0`
- **Divisions Architecture:**
  1. **Sanjana Structures:** High-rise formwork, modular scaffolding, civil structures, climbing screens.
  2. **Sanjana Metering:** Smart gas/water meter deployments, IoT flow telemetry, automated calibration benches.
  3. **Sanjana Recovery:** Industrial scrap segregation, MGL recovery, and circular metallurgy services.
- **Data Fetching:** Hybrid SSR / Client-side rendering:
  - **Server-rendered with dynamic fallback:** Homepage, About, Services, Industries, Quality, Contact, Footer via `getSiteContent()`.
  - **Client-rendered with search/filter/state:** Products (`/products`), Projects (`/projects`), Admin Portal (`/admin`), and Enquiry Form (`EnquiryForm.tsx`).
- **Analytics & SEO:** Google Analytics 4 (GA4) integration, Next.js dynamic metadata, `robots.ts`, and `sitemap.ts`.

### 2.3 Database (`database/`)
- **Engine:** PostgreSQL 15+ hosted on Supabase.
- **Extensions:** `pgcrypto` for UUID generation (`gen_random_uuid()`).
- **Security:** Row Level Security (RLS) enabled on all 5 tables (`admins`, `products`, `projects`, `enquiries`, `site_content`). Server accesses the database exclusively via `SUPABASE_SERVICE_ROLE_KEY`.

---

## 3. Directory Layout & File-by-File Analysis

```
sanjana-steel-craft-website/
├── README.md                           # Quick start, setup instructions, and deployment guide
├── database/
│   └── schema.sql                      # PostgreSQL DDL tables, indexes, RLS, and seed data
├── backend/
│   ├── package.json                    # API dependencies and run scripts
│   ├── .env.example                    # Backend environment variable template
│   └── src/
│       ├── create-admin.js             # CLI wizard to provision admin accounts directly in Supabase
│       └── server.js                   # Unified Express application server with all REST endpoints
└── frontend/
    ├── package.json                    # Frontend dependencies and Next.js scripts
    ├── tsconfig.json                   # TypeScript configuration with path alias @/* -> ./src/*
    ├── postcss.config.mjs              # PostCSS config for Tailwind v4
    ├── next.config.ts                  # Allowed remote image hostnames (Unsplash, Cloudinary)
    ├── .env.local.example              # Frontend environment variables template
    └── src/
        ├── lib/
        │   ├── api.ts                  # Client-side API fetch wrapper with JSON & Auth headers
        │   └── server-content.ts       # Server-side content loader with fallback copy
        ├── components/
        │   ├── Header.tsx              # Sticky navigation header with mobile toggle and quick links
        │   ├── Footer.tsx              # Dynamic footer pulling company and contact details
        │   └── EnquiryForm.tsx         # Quote & contact form with honeypot & Turnstile support
        └── app/
            ├── layout.tsx              # Root HTML shell, GA4 injection, metadata base
            ├── globals.css             # Full industrial styling system and responsive breakpoints
            ├── robots.ts               # Robots.txt route handler (disallows /admin)
            ├── sitemap.ts              # Dynamic XML sitemap generator
            ├── page.tsx                # Homepage with hero, capabilities, and value props
            ├── about/page.tsx          # Company profile, vision, mission, and infrastructure
            ├── services/page.tsx       # Manufacturing, fabrication, and custom engineering services
            ├── industries/page.tsx     # Target sectors (Construction, Industrial, EPC)
            ├── quality/page.tsx        # Quality assurance approach and compliance disclaimers
            ├── contact/page.tsx        # Contact details, embedded Google Map, and enquiry form
            ├── products/
            │   ├── layout.tsx          # SEO metadata for products
            │   └── page.tsx            # Live searchable & category-filtered product catalogue
            ├── projects/
            │   ├── layout.tsx          # SEO metadata for projects
            │   └── page.tsx            # Delivered project portfolio card grid
            └── admin/
                └── page.tsx            # Full-featured single-page admin dashboard
```

---

## 4. Deep-Dive File Context: What Each File Does & Why It Exists

### 4.1 Database Layer

#### `database/schema.sql`
- **What it contains:** Complete SQL migration script defining schemas, constraints, default UUIDs, indexes, RLS policies, and bootstrap seed content.
- **Why we are using it:**
  - `admins`: Stores back-office users with columns `id`, `email`, `password_hash`, `role` (`'owner'|'admin'|'editor'`), `active`, and `created_at`.
  - `products`: Product catalogue records (`name`, `slug`, `category`, `summary`, `description`, `specifications` (JSONB), `image_url`, `catalogue_url`, `featured`, `published`, `sort_order`).
  - `projects`: Portfolio case studies (`title`, `slug`, `division`, `location`, `description`, `image_url`, `completed_on`, `published`).
  - `enquiries`: Inbound lead tracking (`enquiry_type` (`'quote'|'contact'`), `name`, `company`, `email`, `phone`, `subject`, `division`, `message`, `status` (`'new'|'in_progress'|'quoted'|'closed'`), `source`).
  - `site_content`: Key-value JSONB store (`key` primary key, `value` JSONB) enabling dynamic CMS editing for `'home'`, `'about'`, `'services'`, `'industries'`, `'quality'`, `'company'`, and `'contact'`.
  - **Seed Data:** Populates default company copy and 3 baseline products (`Structural Steel Sections`, `Fabricated Steel Components`, `Steel Plates & Sheets`) to prevent empty pages before admin entry.

---

### 4.2 Backend Layer

#### `backend/package.json`
- **What it contains:** Node.js package manifest (`type: module`). Defines start script `node src/server.js`, dev script `node --watch src/server.js`, and `npm run create-admin`.
- **Why we are using it:** Keeps dependencies minimal, modern, and production-ready with native Node `--watch` flag.

#### `backend/.env.example`
- **What it contains:** Reference configuration keys: `PORT`, `NODE_ENV`, `FRONTEND_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `JWT_EXPIRES_IN`, Cloudinary keys, SMTP mailer keys, `ENQUIRY_TO`, and `TURNSTILE_SECRET_KEY`.
- **Why we are using it:** Documents required secrets without leaking credentials into source control.

#### `backend/src/create-admin.js`
- **What it contains:** Interactive CLI tool using Node's `readline/promises`, `bcryptjs`, and `@supabase/supabase-js`.
- **Why we are using it:** Secure bootstrapping mechanism. Solves the chicken-and-egg problem of creating the very first administrative account (`owner`) directly in Supabase using the service-role key, enforcing minimum 12-character passwords and email validation.

#### `backend/src/server.js`
- **What it contains:** The primary application API server (207 lines) containing all routes, security middleware, and integrations.
- **Why we are using it:**
  - **Security Layer:** Configures Helmet, CORS with credential support, JSON body limit (1MB), and rate limiting.
  - **RBAC Authentication Middleware (`auth(roles)`):** Parses `Authorization: Bearer <token>`, verifies JWT against `JWT_SECRET`, checks user role against required permission tiers (`owner`, `admin`, `editor`).
  - **Validation Schemas:** Zod schemas for `loginSchema`, `enquirySchema`, `productSchema`, and `projectSchema`.
  - **Public Routes:**
    - `GET /api/health`: Service health check.
    - `POST /api/auth/login`: Admin authentication with rate limiting (10 attempts / 15 min).
    - `GET /api/products`: Published products listing with optional `?category=` filter and `?q=` text search.
    - `GET /api/projects`: Published projects ordered by creation date descending.
    - `GET /api/content/:key`: Fetches public JSON page copy.
    - `POST /api/enquiries/contact` & `POST /api/enquiries/quote`: Ingests customer leads with honeypot trap (`website` field) and Cloudflare Turnstile verification. Triggers async email alerts via `nodemailer` without blocking HTTP response.
  - **Admin Routes (`/api/admin/*`):**
    - `GET /api/admin/me`: Returns active session identity and role.
    - `GET /api/admin/content/:key` & `PUT /api/admin/content/:key`: View and update dynamic page content.
    - `GET /api/admin/enquiries` & `PATCH /api/admin/enquiries/:id`: Lead inbox and status progression (`new` -> `in_progress` -> `quoted` -> `closed`).
    - `GET /api/admin/products`, `POST /api/admin/products`, `PUT /api/admin/products/:id`, `DELETE /api/admin/products/:id`: Complete CRUD for product catalogue.
    - `GET /api/admin/projects`, `POST /api/admin/projects`, `PUT /api/admin/projects/:id`, `DELETE /api/admin/projects/:id`: Complete CRUD for project portfolio.
    - `POST /api/admin/upload`: Handles multipart file uploads via Multer and stores them directly into Cloudinary folder `steelcraft`, returning permanent HTTPS URLs.

---

### 4.3 Frontend Layer

#### `frontend/package.json`
- **What it contains:** Next.js 15, React 19, Tailwind CSS v4 dependencies and scripts (`dev`, `build`, `start`, `lint`).
- **Why we are using it:** Modern, lightweight frontend app shell optimized for Core Web Vitals and SEO performance.

#### `frontend/next.config.ts`
- **What it contains:** Next.js configuration whitelisting `images.unsplash.com` and `res.cloudinary.com` remote domains for optimized image rendering.
- **Why we are using it:** Prevents security blocks on external image loading in Next.js image components.

#### `frontend/src/lib/api.ts`
- **What it contains:** Universal client-side fetch helper `api<T>(path, options, token)` and API base URL export.
- **Why we are using it:** Standardizes request headers (`Content-Type: application/json`, `Authorization: Bearer`), handles error response parsing, and avoids repetitive fetch boilerplate across React components.

#### `frontend/src/lib/server-content.ts`
- **What it contains:** Server-side helper `getSiteContent<T>(key, fallback)` with `cache: 'no-store'`.
- **Why we are using it:** Enables server components to query the Express `/api/content/:key` endpoint on demand. If the backend is temporarily offline or unconfigured, it gracefully falls back to static hardcoded text, ensuring the public website never crashes or renders blank screens.

#### `frontend/src/components/Header.tsx`
- **What it contains:** Sticky navigation bar containing the company logo/mark, desktop navigation links, responsive mobile hamburger drawer, and prominent "Contact Us" CTA button.
- **Why we are using it:** Primary user navigation across all website pages.

#### `frontend/src/components/Footer.tsx`
- **What it contains:** Server component footer fetching company profile and contact details from `site_content`.
- **Why we are using it:** Provides site-wide contact info (`address`, `email`, `phone`), navigation links, and copyright text, dynamically updatable via the admin dashboard.

#### `frontend/src/components/EnquiryForm.tsx`
- **What it contains:** Interactive client-side form component for quotes and general contact queries. Includes bot protection:
  - Invisible honeypot field (`website`).
  - Cloudflare Turnstile CAPTCHA widget script loader and token handler.
  - Automatic pre-fill for product name if passed via URL parameter (`?product=...`).
- **Why we are using it:** Central conversion engine for capturing inbound customer inquiries.

#### `frontend/src/app/layout.tsx`
- **What it contains:** Root layout component wrapping all pages with `Header`, `Footer`, global CSS styles, SEO metadata base, and optional Google Analytics 4 tracking snippet.
- **Why we are using it:** Enforces consistent layout hierarchy, font styles, and analytics tracking across all pages.

#### `frontend/src/app/globals.css`
- **What it contains:** Tailwind CSS directives, CSS custom properties (`--ink`, `--gold`, `--plum`), custom utility classes (`.steel-hero`, `.capability-card`, `.admin-shell`), typography clamps, and responsive media queries for mobile/tablet.
- **Why we are using it:** Provides the custom, high-contrast industrial dark/orange aesthetic tailored for a steel fabrication firm.

#### `frontend/src/app/robots.ts` & `frontend/src/app/sitemap.ts`
- **What it contains:** Native Next.js search engine metadata endpoints.
- **Why we are using it:** Allows search bots to index all public content pages while explicitly disallowing `/admin` from indexing.

#### `frontend/src/app/page.tsx` (Homepage)
- **What it contains:** Industrial hero banner with headline and CTA buttons, capability preview cards (Manufacturing, Fabrication, Project Solutions), value proposition statement, and lead-generation CTA banner.
- **Why we are using it:** Primary entry point designed to convert B2B project managers, contractors, and procurement engineers.

#### `frontend/src/app/about/page.tsx`
- **What it contains:** Displays company profile, vision, mission, and workshop infrastructure details, fetched dynamically from `site_content` ('about' and 'company').
- **Why we are using it:** Builds commercial credibility and institutional trust for B2B contracts.

#### `frontend/src/app/services/page.tsx`
- **What it contains:** Detailed breakdown of core industrial service lines (Steel Manufacturing, Custom Steel Fabrication, Project Engineering Solutions) with alternating visual layout cards.
- **Why we are using it:** Explains technical manufacturing capabilities and directs users to request a quotation.

#### `frontend/src/app/industries/page.tsx`
- **What it contains:** Industry-specific value propositions covering Construction & Infrastructure, Industrial Manufacturing, and Engineering & EPC.
- **Why we are using it:** Validates domain experience for specific client verticals.

#### `frontend/src/app/quality/page.tsx`
- **What it contains:** Quality control approach, testing protocols, and certification placeholders.
- **Why we are using it:** Fulfills standard vendor qualification criteria for industrial clients.

#### `frontend/src/app/contact/page.tsx`
- **What it contains:** Contact hub displaying business address, phone, direct email, WhatsApp click-to-chat link, responsive Google Maps embed, and the interactive `EnquiryForm`.
- **Why we are using it:** Primary lead capture page supporting both quote requests (`?type=quote`) and direct inquiries.

#### `frontend/src/app/products/page.tsx` & `products/layout.tsx`
- **What it contains:** Client-side product catalogue featuring real-time keyword search, category filter pills, technical specifications grid, downloadable PDF brochures, and direct "Request a Quote" buttons.
- **Why we are using it:** Enables prospective buyers to review specifications and initiate targeted RFQs (Requests for Quote).

#### `frontend/src/app/projects/page.tsx` & `projects/layout.tsx`
- **What it contains:** Portfolio gallery showing completed structural steel and fabrication projects with location and division tags.
- **Why we are using it:** Demonstrates proven track record and fabrication capacity.

#### `frontend/src/app/admin/page.tsx`
- **What it contains:** Full single-page Admin Management Console (SPA inside Next.js):
  - Session management using `sessionStorage` and JWT verification via `/api/admin/me`.
  - Tab 1: **Enquiries** — View customer requests, details, and change status (`new`, `in_progress`, `quoted`, `closed`).
  - Tab 2: **Products** — Add, edit, publish/unpublish, feature, re-order, upload images/PDFs, and delete product records.
  - Tab 3: **Projects** — Add, edit, publish/unpublish, upload project photos, and delete project records.
  - Tab 4: **Site Content** — Live JSON editor allowing Owners and Admins to edit page copy directly in PostgreSQL (`site_content` table).
- **Why we are using it:** Eliminates dependency on developers for day-to-day catalogue updates, project additions, and page copy changes.

---

## 5. Architectural Data Flow & Security Model

```mermaid
flowchart TD
    User([Customer / Visitor]) -->|Browses Pages| NextFE[Next.js Frontend :3000]
    AdminUser([Steelcraft Admin]) -->|Logs into /admin| NextFE

    NextFE -->|Public GET Products/Projects/Content| ExpressAPI[Express API :4000]
    NextFE -->|Submit Enquiry + Turnstile| ExpressAPI
    NextFE -->|Admin Auth & CRUD Operations| ExpressAPI

    ExpressAPI -->|Read / Write Data via Service Key| Supabase[(Supabase PostgreSQL)]
    ExpressAPI -->|Verify CAPTCHA Token| Turnstile[Cloudflare Turnstile]
    ExpressAPI -->|Upload Images & Technical PDFs| Cloudinary[Cloudinary CDN]
    ExpressAPI -->|Send Inbound Lead Alert| SMTP[Corporate SMTP Server]
```

### Role-Based Access Control (RBAC) Matrix

| Operation / Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- |
| Public View (`/api/products`, `/api/projects`, `/api/content/*`) | Public (No Auth) | Only returns records where `published = true` |
| Submit Enquiry (`/api/enquiries/*`) | Public (No Auth) | Rate-limited, honeypot checked, Turnstile verified |
| View Enquiries (`/api/admin/enquiries`) | `owner`, `admin`, `editor` | View inbound customer requests |
| Update Enquiry Status (`PATCH /api/admin/enquiries/:id`) | `owner`, `admin`, `editor` | Change lead status to `in_progress`, `quoted`, `closed` |
| Create / Edit Products & Projects | `owner`, `admin`, `editor` | Full content authoring capability |
| Upload Media (`/api/admin/upload`) | `owner`, `admin`, `editor` | Upload images/brochures to Cloudinary |
| Delete Products & Projects | `owner`, `admin` | Editors are restricted from deleting records |
| Edit Page Copy (`PUT /api/admin/content/:key`) | `owner`, `admin` | Editors cannot alter core site JSON content |

---

## 6. Environment Variables Reference

### Backend (`backend/.env`)
| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `PORT` | No | API listen port (default: 4000) | `4000` |
| `NODE_ENV` | No | Environment mode | `development` or `production` |
| `FRONTEND_ORIGIN` | Yes | CORS allowed frontend URL(s) | `http://localhost:3000` |
| `SUPABASE_URL` | Yes | Supabase Project URL | `https://xyzcompany.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase backend secret key | `eyJhbGciOi...` |
| `JWT_SECRET` | Yes | Long random secret for signing tokens | `super-secret-random-key` |
| `JWT_EXPIRES_IN` | No | Token validity duration (default: 8h) | `8h` |
| `CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary cloud account name | `steelcraft-media` |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API access key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret | `abcde_secret` |
| `SMTP_HOST` | Optional | Outgoing mail server | `smtp.gmail.com` |
| `SMTP_PORT` | Optional | Mail port (default: 587) | `587` |
| `SMTP_SECURE` | Optional | Use TLS (true for 465, false for 587) | `false` |
| `SMTP_USER` | Optional | SMTP username | `alerts@domain.in` |
| `SMTP_PASS` | Optional | SMTP password / app password | `app-specific-password` |
| `MAIL_FROM` | Optional | Sender header | `"Steelcraft" <alerts@domain.in>` |
| `ENQUIRY_TO` | Optional | Recipient email for lead notifications | `sales@domain.in` |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile secret key | `0x4AAAAAA...` |

### Frontend (`frontend/.env.local`)
| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Public URL pointing to the Express API | `http://localhost:4000/api` |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical site URL for SEO / Sitemap | `http://localhost:3000` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile public site key | `0x4AAAAAA...` |
| `NEXT_PUBLIC_GA_ID` | Optional | Google Analytics 4 Measurement ID | `G-XXXXXXXXXX` |

---

## 7. Step-by-Step Developer Workflows

### 7.1 Local Development Startup
1. **Initialize Database:** Run `database/schema.sql` inside the Supabase SQL editor.
2. **Start Backend:**
   ```bash
   cd "backend"
   cp .env.example .env     # Populate SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET
   npm install
   npm run create-admin     # Follow prompt to create initial owner user
   npm run dev              # Runs on http://localhost:4000
   ```
3. **Start Frontend:**
   ```bash
   cd "frontend"
   cp .env.local.example .env.local
   npm install
   npm run dev              # Runs on http://localhost:3000
   ```

### 7.2 Adding New Products or Modifying Page Copy
- Navigate to `http://localhost:3000/admin`.
- Sign in with credentials created via `npm run create-admin`.
- In **Products**, create records with specifications formatted as JSON (e.g. `{"Grade": "IS 2062 E250", "Thickness": "5mm - 50mm"}`).
- In **Site Content**, select sections (`home`, `about`, `services`, `industries`, `quality`, `company`, `contact`) to update text without restarting or redeploying code.

---

## 8. Common Gotchas & Maintenance Notes
1. **Fallback Content:** The frontend will not break if the backend is down. `getSiteContent()` catches errors silently and serves the embedded fallback text.
2. **Honeypot Trap:** Any form submission filling in the hidden `website` input returns `201 OK` immediately to fool bots, but drops the message without storing it in Supabase or firing an email.
3. **Specification Parsing:** The admin panel requires specifications to be valid JSON. If syntax is invalid, the UI flags an error before submitting.
4. **Cloudinary Asset Storage:** PDF catalogues are uploaded under `resource_type: 'raw'`, while images are uploaded under `resource_type: 'image'` in the `steelcraft/` folder.
5. **Session Persistence:** Admin auth tokens are stored in `sessionStorage` under `steelcraft-admin-token`. Closing the tab securely clears the active session.
