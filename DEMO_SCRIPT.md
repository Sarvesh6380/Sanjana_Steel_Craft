# Steelcraft Client Demonstration Script (7–10 Minute Walkthrough)

> **Audience:** Client Stakeholders, Technical Directors, Procurement Officers, Project Managers  
> **Objective:** Demonstrate end-to-end commercial viability: high-impact brand presentation, customer lead capture, instant email notification, real-time admin workflow, and zero-downtime CMS updating.

---

## Pre-Demo Checklist (5 Minutes Before Presentation)

- [ ] **Database Connection:** Supabase project online with `schema.sql` and `demo_seed.sql` executed.
- [ ] **Backend Service:** Running in terminal 1 on port 4000 (`npm run dev`). Healthcheck verified at `http://localhost:4000/api/health`.
- [ ] **Frontend Application:** Running in terminal 2 on port 3000 (`npm run dev`). Accessible at `http://localhost:3000`.
- [ ] **Email Inbox Open:** Have your Ethereal, Mailtrap, or Resend mailbox open in a separate browser tab to show the inbound lead notification in real time.
- [ ] **Demo Credentials Ready:**
  - Owner Account: `owner@steelcraft.in` / `Password@12345`
  - (Optional) Restricted Editor: `editor@steelcraft.in` / `Password@12345`

---

## Walkthrough Timeline & Talking Points

```
00:00 — 02:00 | Act 1: Brand & Capability Exploration (Public Visitor)
02:00 — 04:00 | Act 2: Interactive Product Discovery & RFQ Submission
04:00 — 05:30 | Act 3: Email Notification & Inbound Lead Ingestion
05:30 — 07:30 | Act 4: Back-Office Admin Command Center & Lead Progression
07:30 — 09:00 | Act 5: Real-Time Product Creation & Live CMS Content Editing
09:00 — 10:00 | Act 6: Summary & Technical Architecture Assurance
```

---

### Act 1: Brand & Capability Exploration (00:00 – 02:00)

1. **Open Homepage (`http://localhost:3000`):**
   - *Presenter Talking Point:*  
     > "Welcome to the corporate digital presence for Steelcraft Pvt. Ltd. The design is deliberately industrial, clean, and high-contrast—built to inspire immediate confidence in infrastructure contractors, project engineers, and EPC procurement teams."
   - Scroll through:
     - Hero statement: *"Engineered for strength. Built for endurance."*
     - Value proposition: Highlight the 3 core pillars (Structural Steel Supply, Precision Structural Fabrication, Turnkey Project Engineering).
     - Responsive navigation and verified corporate credentials.

2. **Navigate to About & Services (`/about`, `/services`):**
   - Point out the realistic manufacturing metrics: 45,000 sq. meter fabrication yard, SAW welding, CNC cutting, ISO 9001:2015 quality assurance.

---

### Act 2: Product Discovery & Quote Request (02:00 – 04:00)

1. **Navigate to Products (`/products`):**
   - *Presenter Talking Point:*  
     > "Procurement officers typically know exactly what standard or section they are looking for. Let’s look at how intuitive our catalogue is."
   - Type `"box"` or `"ISMB"` into the search bar: Show instant filtering.
   - Switch categories: Show filter pills (e.g. *Fabricated Components*, *Structural Steel*).
   - Point out technical specifications formatted as clean tabular metadata:
     - Material Grade: `E250 / E350`
     - Standards: `IS 2062 / IS 808`
     - Ultrasonic testing ratings.

2. **Initiate Request for Quote:**
   - Click **"Request a quote →"** on **Heavy Fabricated Box Girders & Columns**.
   - Notice the form opens at `/contact?type=quote&product=Heavy%20Fabricated%20Box%20Girders%20%26%20Columns`.
   - The Subject line is automatically pre-filled: `Quote for Heavy Fabricated Box Girders & Columns`.

3. **Submit the Lead:**
   - Fill in demo buyer details:
     - **Name:** `Vikramaditya Rao`
     - **Company:** `Larsen & Toubro Heavy Civil`
     - **Business Email:** `v.rao@intecc.com`
     - **Phone:** `+91 98201 55678`
     - **Requirement:** `Steel fabrication`
     - **Message:** `Require 450 MT of heavy welded box girders for our flyover package in Pune. Please share commercial quotation and fabrication rolling lead time.`
   - Notice Cloudflare Turnstile verification passes seamlessly.
   - Click **"Send quote request →"**.
   - Observe the instant confirmation message: *"Thank you — your enquiry has been received. Our team will get back to you."*

---

### Act 3: Email Notification & Inbound Alert (04:00 – 05:30)

1. **Switch to Mailbox Tab (Ethereal / Mailtrap / Resend):**
   - Show the newly arrived notification email within seconds.
   - **Subject:** `Website quote: Vikramaditya Rao`
   - **Body:** Shows buyer name, company, verified phone, division, and full specification message.
   - *Presenter Talking Point:*  
     > "Your sales directors and estimating team receive instant alerts on their phones without having to constantly log into a dashboard, ensuring industry-leading response times."

---

### Act 4: Admin Back-Office Command Center (05:30 – 07:30)

1. **Open Admin Portal (`http://localhost:3000/admin`):**
   - Show the secure authentication interface.
   - Sign in with:
     - **Email:** `owner@steelcraft.in`
     - **Password:** `Password@12345`
   - Role badge displays: `OWNER`.

2. **Manage Customer Enquiries Tab:**
   - Point out the newly received inquiry at the top of the list:
     - **Vikramaditya Rao** · `QUOTE` · `Larsen & Toubro Heavy Civil`
   - Demonstrate lead status workflow:
     - Change status from `New` → `In progress`.
     - Change status from `In progress` → `Quoted`.
     - *Notice confirmation toast: "Enquiry status updated."*
     - The change is saved directly to PostgreSQL.

---

### Act 5: Real-Time Content & Catalogue Updates (07:30 – 09:00)

1. **Add a New Product via Admin Tab:**
   - Click **Products** tab -> **"Add product"**.
   - Fill in:
     - **Product name:** `Castellated High-Span Floor Beams`
     - **Category:** `Structural Steel`
     - **Summary:** `Expanded web structural beams for long clear-span commercial floor plates.`
     - **Sort order:** `12`
     - **Specifications (JSON):**
       ```json
       {
         "Standard": "IS 2062 E350",
         "Depth Expansion": "Up to 50% increase",
         "Weight Reduction": "Up to 30%",
         "Finish": "Shot-blasted Sa 2.5"
       }
       ```
     - Toggle **Published: ON** and **Featured: ON**.
   - Click **"Save product"** -> Confirmation toast appears.
   - Open `/products` in a new tab: The new product appears immediately!

2. **Live Site Content Editing (Zero-Downtime CMS):**
   - Click **Site Content** tab in `/admin`.
   - Select section: `Homepage`.
   - Click **"Load section"**.
   - Update `headline` field in the JSON editor:
     - From: `"Engineered for strength. Built for endurance."`
     - To: `"India's Trusted Partner in Heavy Structural Steel & Fabrication."`
   - Click **"Save content"**.
   - Switch back to the public homepage (`/`) and press refresh:
     - The new headline is live instantly with zero deployment or server restart required.

---

### Act 6: Technical Architecture Assurance & Wrap-Up (09:00 – 10:00)

- **Key Architectural Takeaways:**
  1. **Enterprise Reliability:** Next.js 15 server-side fallback ensures that even if backend or database services undergo maintenance, the public corporate website serves rich static content without ever showing an error screen.
  2. **Security by Design:** Row-Level Security (RLS) locks the PostgreSQL database from public client tampering. Admin sessions use 8-hour cryptographically signed JWTs.
  3. **Zero Maintenance Burden:** Day-to-day text edits, enquiry status tracking, and catalogue additions are managed by business staff without engineering intervention.

---

## Demo Fallback & Contingency Plan

| Scenario | Contingency Action |
| :--- | :--- |
| **No Internet Connection during Demo** | The frontend uses local fallback copy. The Next.js and Express servers run locally on `localhost:3000` and `localhost:4000`. |
| **SMTP Mail Server Blocked / Port Blocked** | The API automatically logs email alerts to stdout/stderr in the terminal (`Email notification failed` or terminal preview), and the enquiry row is safely stored in Supabase `enquiries` table regardless of email delivery. |
| **Turnstile CAPTCHA Times Out** | Leave `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` empty in `.env` and `.env.local`; the form will submit directly without challenge. |
| **Accidental Logout** | Use browser autofill or credentials `owner@steelcraft.in` / `Password@12345`. |
