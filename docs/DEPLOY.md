# Deploying the AJ Foundation site

The stack is Next.js 16 on Vercel, Prisma 7 on Neon Postgres, Resend for email, Paystack for donations and Cloudflare Turnstile for spam protection.

## 1. Update the production database (one time, for this redesign)

The redesign adds tables and columns. All changes are **additive**: nothing is dropped or renamed.

- **New tables:** `xcel_sessions`, `partners`, `documents`, `donations`, `newsletter_subscribers`
- **New columns on `contact_submissions`:** `phone`, `organization`, `form_type`, `data`
- **New column on `impact_stories`:** `consent_confirmed`
- **New enum value:** `MENTOR` on `InquiryType`

Until these exist, the public site still works: forms fall back to a minimal insert and new sections render empty. Admin → Launch checklist shows a red "Database" item.

Steps:

1. In Neon, create a branch or backup of production first.
2. Run, with the production `DATABASE_URL`:

   ```bash
   DATABASE_URL="postgresql://…neon…" npx prisma db push
   ```

   Prisma should report only creates and adds. **If it proposes to drop or reset anything, stop**: answer *no* and investigate. The schema in this branch was written to be purely additive.

3. Don't re-run `npm run db:seed` on production. It contains a hard-coded admin password; see section 5.

## 2. Environment variables (Vercel → Settings → Environment Variables)

Every variable is documented in `.env.example`.

**Required:**

- `DATABASE_URL`, `JWT_SECRET`, `REFRESH_SECRET`, `NEXT_PUBLIC_SITE_URL`

**Strongly recommended:**

- **Email:** `RESEND_API_KEY`, `EMAIL_FROM` (on a domain verified in Resend) and `NOTIFY_EMAIL`. Without these, forms are stored but no emails go out.
- **Spam protection:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Create a widget in Cloudflare → Turnstile and add every hostname (ascend360.org, www., and any new domain).
- **Donations:** `PAYSTACK_SECRET_KEY` and `PAYSTACK_CURRENCIES` (`NGN`, or `NGN,USD` once Paystack enables USD on your account).
- **Uploads:** `S3_BUCKET_NAME`, `S3_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`. For Cloudflare R2, also set `S3_ENDPOINT` and `S3_PUBLIC_URL`, and enable public access on the bucket (r2.dev or a custom domain). Also add a CORS rule allowing `PUT` from your site's origin.

**Optional:**

- **Analytics:** `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.
- **Newsletter sync:** `RESEND_SEGMENT_ID` / `RESEND_AUDIENCE_ID` or `MAILCHIMP_API_KEY` + `MAILCHIMP_LIST_ID`. Subscribers are always stored in the database regardless.
- **Domain move:** `PRIMARY_HOST` / `LEGACY_HOSTS`. See `DOMAIN-MIGRATION.md`.
- **Placeholders:** `NEXT_PUBLIC_SHOW_PLACEHOLDERS`. Leave it as `true` until CONTENT-NEEDED.md is done.

`NEXT_PUBLIC_*` values are baked in at build time, so **redeploy after changing them**.

## 3. Paystack

1. Dashboard → Settings → API Keys & Webhooks:
   - Copy the **secret key** into `PAYSTACK_SECRET_KEY`. Use the test key first.
   - Set the **Webhook URL** to `https://<your-domain>/api/webhooks/paystack`.
2. Test with the test key. Paystack's test cards are listed in their docs.
   - Donate → you're redirected to Paystack → pay → you land on `/donate/thank-you`.
   - A row appears in Admin → Donations with status `SUCCESS`.
   - The receipt and notification emails arrive (if Resend is configured).
3. Switch to the live key and redeploy.

The webhook verifies Paystack's HMAC signature, and processing is idempotent: a receipt is sent once even if Paystack retries. Card details never touch this server.

## 4. Deploy

Push the branch and merge to `master`; Vercel builds with `prisma generate && next build`.

After deploying, open **`/admin/launch`**. It checks the database, settings, documents, team, stories and environment variables live.

## 5. Security housekeeping

- The seed script (`prisma/seed.ts`) hard-codes the first admin's password. If production was ever seeded with it, **change it now**: Admin → Users → the key icon ("Change password") on your account. Remove or rotate any unused admin accounts in Admin → Users.
- Settings (CAC number, bank details) can only be edited by `ADMIN` users. Content can be edited by `ADMIN` and `EDITOR` users.
- Uploads are limited to images and PDFs (≤20 MB). SVG is deliberately blocked because it can carry scripts.

## 6. Local development

```bash
cp .env.example .env.local   # fill in DATABASE_URL etc.
npm install
npx prisma db push           # against a dev database, never production
npm run db:seed              # dev only
npm run dev
```
