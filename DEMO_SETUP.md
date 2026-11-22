# Steelcraft Website & API — Demo Setup Guide

This guide provides exact copy-paste steps to take the project from a fresh clone to a fully functional, live-demo-ready state with realistic industrial data.

---

## Prerequisites

- **Node.js**: `v18.17+` or `v20+` (tested on Node v20/v24)
- **NPM**: `v9+` or `v10+`
- **Supabase Account**: Free tier at [supabase.com](https://supabase.com)
- **Cloudinary Account (Optional for media uploads)**: Free tier at [cloudinary.com](https://cloudinary.com)
- **Mailtrap or Ethereal Email Account (For lead notifications)**: Free tier at [mailtrap.io](https://mailtrap.io) or [ethereal.email](https://ethereal.email)

---

## Step 1: Database Setup (Supabase)

1. Log into your [Supabase Dashboard](https://supabase.com/dashboard) and click **"New Project"**.
2. Name the project `steelcraft-db`, set a secure database password, and select your preferred region (e.g. `ap-south-1` Mumbai).
3. Once the database is provisioned, go to the **SQL Editor** in the left sidebar.
4. Open `database/schema.sql`, paste its contents into the SQL Editor, and click **Run**.
   - *This creates all tables (`admins`, `products`, `projects`, `enquiries`, `site_content`), sets up indexes, and activates Row Level Security (RLS).*
5. Open `database/demo_seed.sql`, paste its contents into the SQL Editor, and click **Run**.
   - *This populates 11 industrial products with real IS 2062 specifications, 7 Indian infrastructure projects, 14 realistic client enquiries across all statuses, and complete non-lorem-ipsum website copy.*
6. Retrieve your API credentials:
   - Go to **Project Settings** -> **API**.
   - Copy **Project URL** (e.g. `https://xyzcompany.supabase.co`).
   - Copy **`service_role` (secret)** key. *(Never share or expose this key on the client!)*

---

## Step 2: Backend Configuration & Admin Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create your `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in your Supabase credentials:
   ```ini
   PORT=4000
   NODE_ENV=development
   FRONTEND_ORIGIN=http://localhost:3000,http://127.0.0.1:3000

   # Supabase
   SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=YOUR_ACTUAL_SERVICE_ROLE_KEY

   # JWT Secret (generate any long random string)
   JWT_SECRET=steelcraft_super_secret_jwt_demo_key_2026_xyz
   JWT_EXPIRES_IN=8h

   # Cloudinary (Leave empty or fill with free tier credentials)
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=

   # Free SMTP Sandbox for Demo (e.g. Mailtrap or Ethereal)
   SMTP_HOST=smtp.ethereal.email
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your_ethereal_user@ethereal.email
   SMTP_PASS=your_ethereal_password
   MAIL_FROM="Steelcraft Pvt. Ltd. <enquiry@steelcraft.in>"
   ENQUIRY_TO=director@steelcraft.in

   # Cloudflare Turnstile Official Test Key (Always Passes)
   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
   ```

4. Install backend dependencies (if not already installed):
   ```bash
   npm install
   ```

5. Provision your demo admin accounts:
   ```bash
   npm run create-admin
   ```
   Follow the interactive prompts:
   - **Owner Account:**
     - Admin email: `owner@steelcraft.in`
     - Password: `Password@12345` (at least 12 characters)
     - Role: `owner`
   - *(Optional) Create a second account to demo Editor restrictions:*
     - Run `npm run create-admin` again
     - Admin email: `editor@steelcraft.in`
     - Password: `Password@12345`
     - Role: `editor`

6. Start the API server:
   ```bash
   npm run dev
   ```
   *Output confirmation: `Steelcraft API listening on 4000`*

---

## Step 3: Frontend Configuration & Startup

1. Open a second terminal window and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Create your `.env.local` file from the template:
   ```bash
   cp .env.local.example .env.local
   ```
3. Open `.env.local` and verify:
   ```ini
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   NEXT_PUBLIC_SITE_URL=http://localhost:3000

   # Cloudflare Turnstile Official Test Site Key (Always Passes)
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA

   # Optional analytics and verification
   NEXT_PUBLIC_GA_ID=
   NEXT_PUBLIC_GSC_VERIFICATION=
   ```
4. Install frontend dependencies (if not already installed):
   ```bash
   npm install
   ```
5. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *Output confirmation: `Ready in ... ms on http://localhost:3000`*

---

## Step 4: Verification Checklist

Visit the following URLs in your browser:

1. **API Health Check**: [http://localhost:4000/api/health](http://localhost:4000/api/health)
   - Expect: `{"status":"ok","service":"Steelcraft API"}`
2. **Public Website**: [http://localhost:3000](http://localhost:3000)
   - Expect: Full industrial homepage with live content loaded from Supabase.
3. **Products Page**: [http://localhost:3000/products](http://localhost:3000/products)
   - Expect: 11 industrial steel items, filterable by category, searchable with live keywords.
4. **Projects Page**: [http://localhost:3000/projects](http://localhost:3000/projects)
   - Expect: 7 completed infrastructure projects with images and details.
5. **Contact Page & Lead Submission**: [http://localhost:3000/contact](http://localhost:3000/contact)
   - Submit a quote or contact enquiry with Turnstile enabled.
   - Expect: Immediate success confirmation and entry created in Supabase `enquiries`.
6. **Admin Panel**: [http://localhost:3000/admin](http://localhost:3000/admin)
   - Sign in with `owner@steelcraft.in` / `Password@12345`.
   - View enquiries, update status to `in_progress`, modify product catalog, and test JSON site content editing.

---

## Cloudflare Turnstile Test Keys Reference

For automated testing and live client demos, Cloudflare provides official dummy keys that do not require creating a Cloudflare account:

| Key Type | Value | Behavior |
| :--- | :--- | :--- |
| **Site Key (Public)** | `1x00000000000000000000AA` | Always passes client-side challenge |
| **Secret Key (Backend)** | `1x0000000000000000000000000000000AA` | Always verifies successfully (`success: true`) |
| **Blocking Site Key** | `2x00000000000000000000AB` | Simulates failed challenge / blocked bot |
| **Blocking Secret Key** | `2x0000000000000000000000000000000AB` | Verification returns `success: false` |

*(To disable Turnstile altogether during local development, leave both `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` empty in their respective `.env` files).*
