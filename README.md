# The AJ Foundation website

The public website and admin CMS for **The AJ Foundation**, the operating name of the Alabi Johnson Humanitarian Foundation (formerly ascend360). It runs on Next.js 16 (App Router), Prisma 7 and Postgres, with Tailwind v4.

| Doc | What it's for |
|---|---|
| [CONTENT-NEEDED.md](CONTENT-NEEDED.md) | Every fact, photo and text the organisation still has to supply. Nothing has been invented. |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Database update, environment variables, Paystack, deploy. |
| [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) | Manual pre-launch checks. Pairs with `/admin/launch`. |
| [docs/DOMAIN-MIGRATION.md](docs/DOMAIN-MIGRATION.md) | Moving from ascend360.org to a new domain. |
| [SETUP.md](SETUP.md) | Original setup notes. |

## Where things live

- **`lib/site.ts`**: organisation facts, navigation, programmes, SDGs, donation and sponsorship tiers. These are the defaults for every setting.
- **Admin → Settings**: overrides those defaults without code. This covers the CAC number, stats, contact details, bank details and social links.
- **`lib/forms.ts`**: the student, volunteer, mentor, partner and contact forms. One definition drives both the form UI and the server validation.
- **`app/(public)/`**: public pages. All are server-rendered on each request, so admin edits show immediately.
- **`app/(admin)/admin/`**: the CMS. It covers Sessions, Partners, Documents, Donations, Subscribers, Impact Stories, Team, Blog, Submissions, Email, Settings and the Launch checklist.
- **`components/site/`**: the design system (Reveal, Counter, PageHero, CtaBand, Placeholder and so on). The design tokens are in `app/globals.css`.

## Development

```bash
cp .env.example .env.local
npm install
npx prisma db push      # dev database only
npm run db:seed         # dev only
npm run dev
```

`npm run lint`, `npx tsc --noEmit` and `npm run build` should all pass before merging.
