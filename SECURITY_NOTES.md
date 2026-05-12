# Security Notes - Sigma Chi Eta Upsilon Website

## What Was Fixed

### Admin Authorization

- `/api/admin/delete-submission` and `/api/admin/clear-submissions` now require verified admin roles, not just a logged-in Google session.
- Admin API request bodies now use Zod validation.
- Admin API routes are rate-limited separately from admin page loads.
- Shared API protection lives in `src/lib/security/admin-api.ts`.
- Owner/admin role overrides are handled consistently in server pages and API routes.
- Added `supabase/security-policies.sql` so browser-side admin mutations are also enforced by Supabase RLS.

### Google OAuth Access

- Google sign-in does not make a user an admin by itself.
- Normal admin access must come from a `profiles` row or a pending `admin_invites` row.
- First-login owner bootstrap is restricted to emails in `ADMIN_OWNER_EMAILS`.
- Owner emails were removed from hardcoded page/client code.

### Interest Form Security

- Recruitment submissions are validated and normalized with Zod.
- Honeypot, origin checks, IP rate limiting, and duplicate email rate limiting are in place.
- Production form submissions with no `Origin` header are rejected.
- Google Sheets writes now use `RAW` input and escape formula-leading characters to reduce spreadsheet formula injection risk.

### Stored XSS Protection

- Public news article bodies are sanitized before rendering rich text.
- Admin invite email values are HTML-escaped before being included in email templates.

### Headers And Browser Hardening

- Security headers are configured in `next.config.ts`.
- CSP is enabled and removes `unsafe-eval` in production.
- HSTS, frame protection, MIME sniffing protection, referrer policy, permissions policy, and cross-domain policy headers are present.
- Metadata now uses `NEXT_PUBLIC_SITE_URL` instead of falling back to localhost in production.

### Git And Secret Hygiene

- `.gitignore` now blocks env files, build output, Vercel config, coverage output, dependency folders, and private key/certificate files.
- `.env.example` documents required variables without real secrets.

## Vercel Configuration

Set these in Vercel Project Settings:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `TRUSTED_ORIGINS` if you need extra preview/staging origins
- `ADMIN_OWNER_EMAILS`
- `RESEND_API_KEY` if invite emails should send
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` if Google Sheets mirroring is enabled
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` if Google Sheets mirroring is enabled
- `GOOGLE_SHEETS_SPREADSHEET_ID` if Google Sheets mirroring is enabled

Keep OAuth provider secrets in the Supabase dashboard unless a server-only integration explicitly needs them.

## Supabase Setup

- Enable Google OAuth in Supabase Auth.
- Add `https://YOUR_DOMAIN.com/auth/callback` to Supabase redirect URLs.
- Add local callback URLs only for development.
- Ensure `profiles.role` allows only `owner`, `admin`, `exec`, `rush_chair`, or `pr`.
- Keep Row Level Security enabled for private tables.
- Run `supabase/security-policies.sql` in the Supabase SQL Editor after your tables exist.
- Use the Admin Access page to invite exec members instead of broad domain access.

## Before Publishing

- Do not commit `.env.local`.
- If any real secret was ever committed, pasted, or shared, rotate it before deploying.
- Confirm `NEXT_PUBLIC_SITE_URL` is `https://aggiesigmachi.vercel.app` or your final custom production origin.
- Add any extra Vercel preview/staging domains to `TRUSTED_ORIGINS`.
- Confirm `ADMIN_OWNER_EMAILS` contains only trusted owner accounts.
- Confirm Supabase Google OAuth redirect URLs include the production callback URL.
- Review Vercel logs for missing environment variables after first deploy.
