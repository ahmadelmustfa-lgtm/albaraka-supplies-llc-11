## Hard-Won Rules (learned the hard way)

### CI / Dependencies
- npm ci passing locally ≠ passing in CI. The local ~/.npm cache deceives. Always test with `npm cache clean --force && rm -rf node_modules && npm ci` to simulate CI's clean environment.
- Keep @swc/helpers as a DIRECT dependency — next-intl needs it; npm ci skips it as optional+peer on a clean cache otherwise.
- Node 20 only (.nvmrc + engines). CI and Vercel run Node 20, NOT 24. Never regenerate package-lock.json under Node 24.

### Environment Variables
- Read feature flags at RUNTIME (export const dynamic = "force-dynamic"), never as build-time constants — build-time bakes the value and ignores later env var changes.
- Always .trim().toLowerCase() env var values. Hidden whitespace breaks comparisons ("true " !== "true").

### Database
- Verify actual schema (column names AND status values) BEFORE writing dependent SQL. profiles uses "organization_id"; other tables use "org_id".
- Migrations are additive + idempotent (IF NOT EXISTS, CREATE OR REPLACE). Apply manually via Supabase SQL Editor.

### Debugging (golden rules)
- Analyze Sentry stack traces before making fixes.
- Never guess runtime errors without logs.
