# SANJANA STEEL CRAFT — Corporate Website & Infrastructure Portal

Official modern web application and backend API for **SANJANA STEEL CRAFT** (MSME UDYAM-MH-18-0017647), leading manufacturers of specialized high-rise safety screening, heavy metro formwork, cantilever form travellers, modular scaffolding, and civil infrastructure flyovers.

---

## 🏗️ Architecture & Features

- **Frontend:** Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4).
- **Backend API:** Node.js Express server with secure CORS, helmet, rate limiting, and JWT authentication.
- **Database:** PostgreSQL via Supabase with Row Level Security (RLS) and demo-mode fallback for local testing.
- **Divisions:**
  1. **Safety Screening** (High-rise climbing screens, perimeter protection, fall-arrest systems)
  2. **Sanjana Structures** (U-Girder metro formwork, Form Travellers, road flyovers, certified Doka OEM components)
  3. **Sanjana Metering** (Smart metering, IoT utility telemetry, flow measurement benches)
- **Official Credentials & Approvals:** Authentic documentation and certificates (MSME Udyam, MMRDA Metro Line 2B & 5 GC approvals).
- **Clientele & Partners:** 16-client symmetrical portfolio grid with vector logos (*DOKA, Daewoo-TPL JV, L&T-ECC, KEC, Afcons, NCC, Simplex, J.M. Mhatre, APCO, Blue Star, Sterling and Wilson, Tata Projects, Tata Power, MMRDA, STEC, DFCCIL*).
- **Interactive Enquiry & Quote Engine:** Validated form with Cloudflare Turnstile CAPTCHA support and demo fallback.

---

## 🚀 Quick Start Guide (Running on Another Device)

### Prerequisites
- **Node.js:** v18.18+ or v20+ (Node.js 20 LTS recommended)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/Sarvesh6380/Sanjana_Steel_Craft.git
cd Sanjana_Steel_Craft
```

### 2. Backend Setup
```bash
cd backend

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Start development API server (runs on port 4000)
npm run dev
# OR for production: node src/server.js
```
> **Note:** The backend automatically operates in demo mode if placeholder Supabase keys are used, allowing immediate local testing without requiring external credentials.

### 3. Frontend Setup
In a new terminal window:
```bash
cd frontend

# Copy environment template
cp .env.local.example .env.local

# Install dependencies
npm install

# Start Next.js development server
npm run dev
# OR build and run production:
# npm run build
# npm run start
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🛡️ Security & Environment Variables

All sensitive credentials and secret keys are protected:
- `.env` and `.env.local` files are strictly excluded via `.gitignore`.
- Safe template files (`.env.example` and `.env.local.example`) are provided with dummy test keys.
- Cloudflare Turnstile test keys (`1x00000000...`) are pre-configured so forms submit safely in testing environments without blocking.

---

## ⚙️ CI/CD Pipeline

A GitHub Actions workflow is included at `.github/workflows/ci.yml`:
- **Frontend CI:** Lints source files and verifies the Next.js production build.
- **Backend CI:** Checks dependency integrity and environment variable templates.
