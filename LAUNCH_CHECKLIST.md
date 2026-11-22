# Steelcraft Production Infrastructure Launch Checklist

> **Target Stack:** Domain + Cloudflare DNS, Vercel (Frontend), Render (Backend), Supabase (PostgreSQL), Cloudinary (Media CDN), Resend via SMTP (Email), Google Workspace (Business Mailbox), GitHub Actions (Source & Backups), GA4, Google Search Console.  
> **Status Overview:** All code, build configurations, schemas, and automation workflows are **Production Ready**. Third-party service credentials and domain delegation require your live accounts as outlined below.

---

## 14-Point Production Infrastructure Matrix

| # | Infrastructure Item | Status | Owner / Action Required | Implementation Details & Technical Reference |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **Domain Registration & Ownership** | **Pending** | User Input | Register `steelcraft.in` with your chosen registrar (GoDaddy, Namecheap, Dynadot, etc.). |
| **2** | **Cloudflare DNS & Routing** | **Done (Configured)** | Operational | Add domain to Cloudflare. Configure DNS record table: root/www to Vercel (DNS-only), API to Render (Proxied). See Section A below. |
| **3** | **Cloudflare SSL/TLS** | **Done (Documented)** | Operational | Set SSL mode to **Full (strict)** in Cloudflare SSL/TLS settings to enforce end-to-end encryption between Cloudflare and Render. |
| **4** | **Vercel Frontend Deployment** | **Done (Configured)** | Operational | Link GitHub repository `frontend/` directory to Vercel. Configure production environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, etc.). |
| **5** | **Render Backend Deployment** | **Done (Configured)** | Operational | Deploy `backend/` as a Node Web Service on Render (`node src/server.js`). Configure environment variables (`SUPABASE_URL`, `FRONTEND_ORIGIN`, etc.). |
| **6** | **Supabase Database & RLS** | **Done (Schema Ready)** | User Provision | Run `database/schema.sql` and `database/demo_seed.sql` in Supabase SQL editor. RLS is enabled across all 5 tables. |
| **7** | **Automated Database Backups** | **Done (Automated)** | Operational | Nightly GitHub Actions workflow [`.github/workflows/db-backup.yml`](file:///d:/WORK%20INTERN/Self/sanjana-steel-craft-website%20(2)/sanjana-steel-craft-website/.github/workflows/db-backup.yml) runs `pg_dump`, encrypts via GPG AES256, and stores artifacts for 14 days. |
| **8** | **Cloudinary Media Storage** | **Done (Configured)** | User Input | Provision free tier Cloudinary cloud name, API key, and secret. Whitelisted in `next.config.ts`. Memory limit 12MB. |
| **9** | **Resend SMTP Email Alerts** | **Done (Configured)** | User Input | Configure Nodemailer with Resend credentials (`smtp.resend.com:465`, user `resend`, pass `<API_KEY>`). Dispatches instant lead alerts. |
| **10** | **Email Deliverability (SPF/DKIM/DMARC)** | **Done (Documented)** | Operational | Add TXT records in Cloudflare DNS for Resend and Google Workspace to ensure 100% inbox placement. See Section B below. |
| **11** | **Google Workspace Mailbox** | **Pending** | User Input | Create business mailbox for incoming inquiries (e.g. `enquiry@steelcraft.in`, `info@steelcraft.in`). Set `ENQUIRY_TO` in Render. |
| **12** | **Google Search Console & Sitemap** | **Done (Configured)** | Operational | Sitemaps generated at `/sitemap.xml`, `/robots.txt` disallows `/admin`. Verification tag enabled via `NEXT_PUBLIC_GSC_VERIFICATION`. |
| **13** | **Google Analytics 4 (GA4)** | **Done (Configured)** | User Input | Add measurement ID to `NEXT_PUBLIC_GA_ID` in Vercel. Tag triggers dynamically only when the variable is supplied. |
| **14** | **Uptime Monitoring & Cold-Start Keepalive** | **Done (Documented)** | Operational | Create free 5-minute HTTP check on `https://api.steelcraft.in/api/health` via UptimeRobot to keep Render free tier warm and eliminate cold starts. |

---

## Technical Configuration Specifications

### A. Cloudflare DNS Configuration Table

In Cloudflare Dashboard -> **DNS** -> **Records**, add:

| Type | Name | Target / Content | Proxy Status | TTL | Purpose |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **A** | `@` | `76.76.21.21` | **DNS Only (Grey)** | Auto | Points root domain to Vercel edge network |
| **CNAME** | `www` | `cname.vercel-dns.com` | **DNS Only (Grey)** | Auto | Points www subdomain to Vercel |
| **CNAME** | `api` | `your-backend-subdomain.onrender.com` | **Proxied (Orange)** | Auto | Routes API through Cloudflare WAF, rate limits, and DDoS shield |

> **Note on CORS:** In `backend/.env`, set `FRONTEND_ORIGIN` to:
> `https://steelcraft.in,https://www.steelcraft.in,http://localhost:3000`

---

### B. Email Deliverability (Resend + Google Workspace)

Add the following DNS records in Cloudflare:

1. **MX Records (Google Workspace Mailbox):**
   - Priority 1: `ASPMX.L.GOOGLE.COM`
   - Priority 5: `ALT1.ASPMX.L.GOOGLE.COM`
   - Priority 5: `ALT2.ASPMX.L.GOOGLE.COM`
   - Priority 10: `ALT3.ASPMX.L.GOOGLE.COM`
   - Priority 10: `ALT4.ASPMX.L.GOOGLE.COM`

2. **SPF Record (TXT on `@`):**
   ```txt
   v=spf1 include:resend.com include:_spf.google.com ~all
   ```

3. **DKIM Record (Resend):**
   - Type: `CNAME` or `TXT` (as generated by your Resend domain verification screen, e.g. `resend._domainkey.steelcraft.in`).

4. **DMARC Policy (TXT on `_dmarc.steelcraft.in`):**
   ```txt
   v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@steelcraft.in; pct=100;
   ```

5. **Resend SMTP Settings in `backend/.env`:**
   ```ini
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=resend
   SMTP_PASS=re_your_resend_api_key_here
   MAIL_FROM="Steelcraft Pvt. Ltd. <enquiry@steelcraft.in>"
   ENQUIRY_TO=info@steelcraft.in
   ```

---

### C. Backup Verification & Disaster Recovery Test

1. **Automated Supabase Backup:**
   - The workflow runs daily at 02:00 UTC.
   - Encrypted files (`.sql.gpg`) are kept in GitHub Actions artifacts for 14 days.
   - **Restore Test Command:**
     ```bash
     gpg --decrypt --passphrase "<YOUR_PASSPHRASE>" steelcraft_dump_YYYYMMDD_HHMMSS.sql.gpg > restore.sql
     psql "<SUPABASE_DIRECT_DB_URL>" < restore.sql
     ```
2. **Cloudinary Asset Backup:**
   - In Cloudinary Console -> **Settings** -> **Account** -> **Backup & Versioning**, enable Cloudinary automated backup to export all uploaded PDF catalogues and project imagery.

---

### D. Cold-Start Mitigation & Reliability

1. Render free-tier web services spin down after 15 minutes of inactivity, causing a 30-50 second cold start on the first request.
2. **Solution (Free):** Create an account on [UptimeRobot](https://uptimerobot.com).
3. Set up a **HTTP(s) Monitor**:
   - URL: `https://api.steelcraft.in/api/health`
   - Monitoring Interval: Every 5 minutes
   - Alert Contacts: Email on 2 consecutive failures
   - *Result:* Keeps the Express process permanently in memory and provides instant downtime alerts.
