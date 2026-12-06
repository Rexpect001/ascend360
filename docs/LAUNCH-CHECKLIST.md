# Pre-launch checklist

**Admin → Launch checklist** (`/admin/launch`) checks most of this automatically and live. This page adds the checks a person has to do by hand.

## A. Content and facts

These items block launch. See `CONTENT-NEEDED.md` for the detail.

- [ ] Full CAC number confirmed and entered. The registration year matches the number.
- [ ] Legal form and registered address entered.
- [ ] Trustees listed. Every team member has a correct name, title, bio, photo and LinkedIn. The bio-mismatch warnings are gone.
- [ ] Old "ASCEND360" wording removed from bios and from the seed blog post.
- [ ] Only verified, consented impact stories are ticked. "Fatima A." is confirmed or deleted.
- [ ] Partner logos are shown only with written permission.
- [ ] Donation "what it funds" lines are based on real costs.
- [ ] Sponsorship tier amounts are set.
- [ ] UNICEF/UNESCO context stats are verified (`verified: true`).
- [ ] Transparency documents are uploaded: CAC certificate, constitution, safeguarding policy, latest accounts or report.
- [ ] Every page read once by a second person for tone and accuracy.
- [ ] `NEXT_PUBLIC_SHOW_PLACEHOLDERS=false` set and the site redeployed.

## B. Forms (test on the live site with your own email)

- [ ] Each of these sends a notification to `NOTIFY_EMAIL` and an auto-reply to the sender, and appears in Admin → Submissions:
  - Student registration (`/get-involved/student` and the Xcel360 page)
  - Volunteer
  - Mentor
  - Partner
  - Contact
- [ ] Validation messages appear next to the right fields. Errors are announced by screen readers (the forms use `aria-invalid` and `role="alert"`).
- [ ] Turnstile widget shows and passes.
- [ ] Newsletter signup stores the subscriber (Admin → Subscribers) and syncs to Resend or Mailchimp if configured.
- [ ] Delete the test submissions afterwards.

## C. Donations

- [ ] Test-mode donation completes end to end: Paystack → thank-you page → Admin → Donations shows `SUCCESS` → receipt email arrives.
- [ ] Webhook URL is set in Paystack. Check that a successful test payment arrives even if you close the tab before the redirect.
- [ ] Live key is set, and one small real donation is made and refunded.
- [ ] Bank-transfer details are double-checked digit by digit.

## D. Quality

- [ ] **Mobile:** check on a real low-end Android phone over mobile data. Check the menu, forms, Donate and the countdown. (Layout has been checked automatically at 360 and 390 px with no horizontal scrolling.)
- [ ] **Keyboard only:** Tab through Home, a form and the menu. Focus is always visible, and "Skip to main content" works.
- [ ] **Screen reader:** do a quick NVDA or VoiceOver pass on Home and one form.
- [ ] **Lighthouse** (Chrome DevTools) on Home, Xcel360 and Donate. Aim for Accessibility ≥ 95 and Performance ≥ 85 on mobile.
- [ ] Turn on "reduce motion" in the OS. The animations stop and all content is still visible.
- [ ] Share previews: paste Home, Xcel360 and a news post into WhatsApp, X and LinkedIn. Title, description and image look right.

## E. SEO and analytics

- [ ] `/sitemap.xml` and `/robots.txt` load. Submit the sitemap in Google Search Console.
- [ ] Test Home with Google's Rich Results Test. The NGO organisation data is detected, with the CAC number once set.
- [ ] Plausible is receiving pageviews. Form and donation conversions show as events.
- [ ] Old URLs redirect: `/projects`, `/blog`, `/blog/<slug>`, `/support`, `/partners`, `/governance`, `/privacy`, `/terms`, `/xcel360`.

## F. Security and operations

- [ ] Seeded admin password changed. Unused admin accounts removed.
- [ ] `JWT_SECRET` and `REFRESH_SECRET` are long random values, unique to production.
- [ ] Neon backups / point-in-time restore enabled.
- [ ] Someone owns the `NOTIFY_EMAIL` inbox and replies within the promised response time.
- [ ] The privacy policy (NDPA 2023) is reviewed. A named contact for data requests is confirmed.
