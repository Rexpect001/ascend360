# Content needed before launch

Nothing on the site has been invented. Wherever a real fact, name, photo or figure is missing, the page shows a dashed yellow **"Content needed"** box. This file lists every one of them, grouped by where you fix it.

The live status of most items is at **Admin → Launch checklist** (`/admin/launch`). Refresh it as you go.

When every item is done, set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=false` so any leftover boxes are hidden instead of shown to visitors.

---

## 1. Decisions only you can make (blocking)

| # | Item | Why it matters |
|---|------|----------------|
| 1 | **Full CAC registration number.** The brief gave `CAC/COM/2026/17…10205` with the middle digits missing. | Shown on every page footer, Transparency, receipts and the search-engine (schema) data. Funders check it. |
| 2 | **Registration year.** The CAC number contains "2026", but the brief says registered **2024**. Which is right? | The site currently says "registered 2024" (About, Transparency, schema). |
| 3 | **Legal form.** For example, Incorporated Trustees (Part F, CAMA 2020) or company limited by guarantee. | Transparency page. |
| 4 | **Registered office address.** | Footer, Contact, Transparency and receipts. |
| 5 | **Rebrand wording.** I assumed "formerly ascend360" and used it only on About and in the footer. Is that right, and when did the name change? | About page timeline. |
| 6 | **Domain.** The site ships on `ascend360.org`. If you buy a new domain, see `docs/DOMAIN-MIGRATION.md`. theajfoundation.org and ajfoundation.org are already registered by someone else. | |

## 2. Team: data in the live database is wrong

The live team records have mismatched bios. Fix them in **Admin → Team**; the admin page flags each problem.

| Member (as stored) | Problem |
|---|---|
| Johnson Alabi | Bio uses the old brand "ASCEND360". |
| David Akindoyin, Co-Founder & Director of Programs | Bio describes **"Seun"**, so it is someone else's bio. |
| Ajala Samuel, Co-Founder & Director of Partnerships | Bio describes **"Akindoyin"**, so it is someone else's bio. |
| Damilola Olowookere, Director of Energy | No bio. Also confirm the title: "Energy" isn't one of the stated programmes. |

For **every** trustee and team member, supply:

- full name as they want it shown
- exact title
- a 60–90-word bio
- a square photo, at least 800×800
- a LinkedIn URL
- whether they are a **Trustee** or **Staff/Volunteer**

The Transparency page and the funders' checklist both need the trustees listed.

## 3. Admin → Settings (no code needed)

| Setting | Currently |
|---|---|
| Full CAC number, registered address | empty → placeholder |
| Students reached / scholarships / states | 500 / 10 / 36, from the brief. Update as numbers grow. |
| Partner organisations (count) | empty → the 4th home-page stat is hidden |
| Phone / WhatsApp | empty |
| Response time | "within 2 working days". Confirm. |
| Social links (X, LinkedIn, Instagram, Facebook) | empty → no icons are shown |
| Bank name, account name, NGN account number, SWIFT, USD domiciliary account | empty → the "bank transfer" box shows placeholders |
| Impact report PDF link, CAC certificate PDF link | empty |
| Xcel360 registration link (optional external form), Presentation Day details | empty |
| Featured impact story ID | empty → the home page shows a placeholder |

## 4. Admin content screens

- **Xcel360 Sessions** (`/admin/content/sessions`):
  - Add the next session: title, date and time in Lagos time, speakers, X Spaces link. The home page countdown and the Xcel360 page read from here.
  - Add **past sessions** with *verified* attendance and recording links. They form the session-level evidence on the Impact page.
- **Impact Stories** (`/admin/impact`):
  - Only stories ticked **"Verified & consent confirmed"** appear publicly.
  - The old sample story **"Fatima A."** is published in the database but now hidden. Tick it only if it's a real, consented story; otherwise delete it.
  - Ideally add 3–6 real stories, each with a photo, a quote and **written consent**. For under-18s, get the guardian's consent.
- **Partners** (`/admin/content/partners`):
  - Logos only for organisations that have agreed in writing to be listed.
  - The brief mentions Mastercard Foundation scholarships *won by students*. That makes Mastercard Foundation a scholarship provider, not a partner. Don't list them as a partner without their permission.
- **Documents** (`/admin/content/documents`): upload PDFs for the following.
  - CAC certificate
  - Constitution / trust deed
  - Safeguarding policy
  - Privacy notice (if different from the web page)
  - Annual / impact report
  - Audited or management accounts
  - Conflict-of-interest policy

  The Transparency page lists each category and shows what's missing.
- **Blog Posts** (shown at `/news`):
  - The seed post "Xcel360 Reaches 500 Students" (dated 14 Jan 2024) still says "ASCEND360". Edit or unpublish it.
  - Add 2–3 recent posts (session recaps, scholarship wins).

## 5. Copy that lives in code: send me the text, or edit `lib/site.ts`

| What | Where | Note |
|---|---|---|
| **What each donation amount funds**, e.g. "₦10,000 = data for N students" | `DONATION_TIERS` | Must be based on real costs. |
| **Sponsorship tiers**: names, amounts, benefits | `PARTNER_TIERS` | Amounts currently show a placeholder. |
| **Context statistics**: UNICEF "10.5 million out-of-school children", "1 in 5" | `PROBLEM_STATS` | Check against the latest UNICEF/UNESCO figures, then set `verified: true`. |
| **Nine objectives** | `OBJECTIVES` | Carried over word-for-word from the old site. Confirm or edit. |
| Mission, vision, values | `ORG` | Drafted from the brief. Read and approve. |
| Xcel360 frequency and session length | Xcel360 page | The old site said "every 2–3 months" and "2.5 hours". Still true? |
| Founder story | About page | First session date, attendance and first scholarship win. The old site claimed "80 students at the first session", which hasn't been verified. |
| Timeline milestones | About page | Dated: first session, first scholarship, first Presentation Day, key partnerships. |
| Impact methodology | Impact page | How "students reached" is counted (unique registrations? attendees?). |
| Poverty Reduction and Climate Action programme design | `/programs/...` | Target communities, pilot size, timeline and indicators, once known. |
| Tax-deductibility | Donate page | Only claim it if you've confirmed it. |

## 6. Photos

All images must be real, with consent. Supply at least 1600px on the long edge, in JPG or WebP.

- **Home hero:** Xcel360 students, landscape 1600×1200.
- **Home featured story:** a portrait of that student.
- **About:** the founders together.
- **Xcel360:** a Presentation Day photo.
- **Team:** portraits (see section 2).
- **Logo:** if you have a designed logo (SVG preferred), send it. The current mark is a simple placeholder emblem I drew.

## 7. Accounts and keys (see `docs/DEPLOY.md`)

- **Paystack:** live secret key, plus the webhook URL set in the Paystack dashboard.
- **Resend:** API key, plus a verified sending domain for `EMAIL_FROM`.
- **Cloudflare Turnstile:** site key and secret key.
- **Plausible:** optional, privacy-friendly analytics.
- **S3 or Cloudflare R2:** a bucket for uploads. Without it, admin photo and PDF uploads won't work.
- **Admin password:** change the seeded admin password now. It's hard-coded in `prisma/seed.ts`.
