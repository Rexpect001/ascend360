# Moving to a new domain

The site ships on **ascend360.org**. If you later move to a domain that matches the new name, the move is mostly configuration. Old links and search rankings carry over through permanent (301) redirects.

## Domain availability (checked during the build, not legal advice)

- `theajfoundation.org` and `ajfoundation.org` are **already registered** by others. You'd need to buy them from their owners, if they're for sale.
- `.ng` variants (e.g. `theajfoundation.org.ng`, `ajfoundation.ng`) showed no DNS at the time. Check availability with a NiRA-accredited registrar.
- Pick one canonical domain. Keep ascend360.org **for at least 2–3 years** so the redirects keep working.

## Steps

1. **Buy the domain** and add it to the Vercel project (Settings → Domains). Keep `ascend360.org` attached too.
2. **Email:** in Resend, verify the new sending domain. Then update `EMAIL_FROM` and `NOTIFY_EMAIL`. Keep the old mailbox forwarding.
3. **Set the environment variables** in Vercel:
   ```
   NEXT_PUBLIC_SITE_URL=https://<new-domain>
   PRIMARY_HOST=<new-domain>
   LEGACY_HOSTS=ascend360.org,www.ascend360.org
   ```
   Every request to a legacy host then permanently redirects to the same path on the new host. This is configured in `next.config.ts`.
4. **Update the services that list hostnames:**
   - Turnstile widget hostnames
   - Plausible site (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN`)
   - Paystack webhook URL
   - S3/R2 CORS origin
5. **Redeploy.** `NEXT_PUBLIC_*` values only change on a new build.
6. **Search engines:** in Google Search Console, add the new domain and use *Change of Address* from the old property. Then submit `https://<new-domain>/sitemap.xml`.
7. **Update the text:**
   - Social profile links, email signatures and grant applications.
   - The default `contact.email` (`lib/site.ts` → `SETTINGS_DEFAULTS`), or override it in Admin → Settings.
   - Hard-coded `ascend360.org` fallbacks in `lib/email.ts` and `lib/site.ts`. They're only used when the environment variables are unset, but tidy them up.
