# Development handoff — 2026-12-07

## Branch and scope

- Working branch: `codex/audited-catalog-preview` at `1c5657a`.
- Remote: `feliceleavitt/pcsn-patient-assistance`.
- Confirmed non-production Supabase project: `pcsn-staging`
  (`hdywzivrbtoskxgcsbze`). Do not use `PCSN` (`jkmbybclnfygfnfvvojr`)
  or any production credentials for this work.
- The worktree had one pre-existing untracked path: `supabase/.temp/`. It was
  not edited or removed.

## Work completed since the 2026-10-27 audit

The 2026-10-27 audit was based on `8612e21`. The following commits arrived
afterward:

- `7f81f9a` through `1c5657a` (2026-10-29): secure staging-only volunteer
  invitation/password setup, fixed recipient delivery behavior, an invitation
  form, robust Auth-user lookup, and established-volunteer session support.
- `17dafee` through `9e0ebd0` (2026-10-28): volunteer case-workspace
  usability/accessibility refinements.
- `bc9a43b`, `d832777`, and `c5eaa97` (2026-10-27): patient-message lookup
  correction, intake hydration correction, and the launch-readiness gate.

`8612e21` already made caregiver invitation consumption atomic and single-use.

## 2026-12-07 local verification

All checks ran from this branch with the locked installed dependencies:

| Check | Result |
| --- | --- |
| `npm test` | 110 passing, 0 failures |
| `npm run typecheck` | passed |
| `npm run lint` | passed |
| `npm run build` | passed |

The test total is now 110 (the October note cited 106). The source suite covers
anonymous/cross-owner denial, private document metadata, byte-signature
validation, caregiver acceptance/revocation/single-use behavior, and browser
role grants being absent. It remains a local/PGlite-or-fake verification, not
evidence for a hosted Supabase storage path.

## Preview-to-staging isolation

- `lib/supabase/environment.ts` hard-codes the staging project ref and throws
  whenever `VERCEL_ENV=preview` and `NEXT_PUBLIC_SUPABASE_URL` does not resolve
  to `hdywzivrbtoskxgcsbze.supabase.co`.
- Both browser and server Supabase clients call that guard. The preview UI at
  the stable preview origin loaded and displayed the explicit staging/test
  banner.
- No local secret or Vercel project linkage is stored in this worktree, so the
  actual Vercel environment-variable binding has **not** been independently
  inspected. Treat source enforcement as verified and deployed-variable
  verification as pending.

## Hosted test attempt and blockers

The stable preview route is protected by Vercel Authentication for the current
session. Its static patient-login page can load, but POSTing the authorized
synthetic patient signup through the browser returned the application's
generic `Unable to create account` message; a direct diagnostic request was
intercepted by Vercel with HTTP 401 before reaching the application API.

The locally authenticated Supabase CLI lists only the named staging project as
the linked project, but its current status is `INACTIVE`. A read-only
`supabase migration list --linked` attempt timed out while the service tried
to establish the database login role. No migration or data mutation was made.

Consequently, do **not** mark the following hosted checks complete:

1. Two-account patient isolation (including direct URLs/APIs).
2. Authorized normal-browser encrypted document download and unauthorized
   document denial.
3. Caregiver invitation acceptance, expired-link rejection, reuse rejection,
   and post-revocation denial using staging identities.
4. Migration parity through `025` and remote RLS/storage-policy inspection.
5. Mobile/desktop external-browser smoke testing.

Use only new fictional `example.invalid` accounts after the environment is
available. The failed signup did not receive an API response and must not be
assumed to have created an account.

## Sam Martin staging preview

No invitation, token, account, role, or outbound email was created in this
session. Sam's configuration cannot be confirmed while staging is inactive and
the preview API is Vercel-auth protected.

The implemented safe path is `/api/admin/staging-volunteer-invitation` on the
preview deployment. Before any `send` action, an existing authorized staging
administrator should call its `status` and `preflight` actions for
`sam.martin@pcsnetwork.org`, confirming all of the following:

1. `STAGING_TEST_EMAIL_RECIPIENT` and the volunteer allowlist both contain
   that address.
2. A staging-only `auth.users` identity exists and has `admin_roles.role =
   'admin'`.
3. The preflight reports delivery ready and the dashboard contains synthetic
   records only.
4. The status is acceptable (not a still-pending invitation).

The `admin` role is the existing reviewer role; catalog editing remains
separately restricted by the catalog-administrator authorization check. Do not
send the setup link without explicit approval.

## Resume checklist

1. Wake/restore `pcsn-staging` and wait for it to become healthy. Do not touch
   production.
2. Obtain Vercel-authenticated access to the exact preview deployment and
   verify its Preview environment variables point only to the staging ref.
3. Record remote migration parity through `025`; resolve any divergence before
   using patient data, even synthetic data.
4. Create two synthetic patient accounts and one synthetic caregiver,
   complete the five hosted checks listed above, and retain results outside the
   repository if they include credentials or tokens.
5. Use the Sam status/preflight process above. Request approval immediately
   before any email-send action.
6. Complete the production blockers in `docs/launch-readiness-audit.md`; do
   not deploy production until the hosted evidence and operational controls are
   recorded.

## 2026-12-07 restoration investigation

### Verified state

- A read-only Supabase CLI project listing again reports the linked
  `pcsn-staging` project (`hdywzivrbtoskxgcsbze`) as `INACTIVE`; production
  project `PCSN` was not queried beyond its listing metadata.
- The Supabase CLI has no resume subcommand. Its attempted read-only migration
  listing could not establish the database login role because the project is
  inactive. No schema or data change occurred.
- Supabase documents that Free-plan projects may be paused after roughly a week
  of insufficient database activity and that Dashboard **Resume project**
  restores the prior data and configuration for up to one year. The CLI does
  not identify the account plan or pause timestamp, so automatic inactivity is
  the supported explanation, not yet a dashboard-confirmed root cause.
- GitHub deployment metadata identifies the successful Preview deployment for
  the current commit `1c5657a` (created 2026-10-29 23:42 UTC):
  `https://pcsn-patient-assistance-6atztceoq-pcsn.vercel.app`.
- Supabase Dashboard redirected this browser to sign-in. No resume action,
  Vercel authentication action, environment-variable inspection, invitation,
  or production access has been performed.

### Non-destructive staging restoration (manual)

Use an account that belongs to the Vercel-owned Supabase organization holding
`pcsn-staging`; do **not** select the similarly named production `PCSN`
project.

1. Open `https://supabase.com/dashboard` and sign in using the organization's
   normal identity provider.
2. Select the organization containing `pcsn-staging` (the project ref must be
   `hdywzivrbtoskxgcsbze`).
3. Open **pcsn-staging** and confirm the paused/inactive banner and project
   reference. Save the displayed pause reason/time in the run record.
4. Choose **Resume project**, review the dialog to ensure it names only
   `pcsn-staging`, and confirm. This is the documented restore operation; do
   not use reset, restore-from-backup, delete, transfer, or create-project.
5. Wait until the Overview shows healthy/active and database/auth/storage
   navigation is enabled. No plan change or paid upgrade is needed to perform
   the documented resume operation. Stop and request approval if the Dashboard
   offers an upgrade, billing change, reset, or restore-overwrite instead.

After it is active, run `supabase migration list --linked` from this worktree
and compare the remote list to migrations `001` through `025`. Do not apply a
migration merely to make the lists match; first record the exact difference.

### Vercel authentication and deployed-variable verification

The current preview is protected by Vercel Authentication, which is expected
for a private preview. Use the approved Vercel team/project account:

1. Open the exact Preview URL above in a normal browser.
2. Complete Vercel sign-in. If access is requested, ask a project owner to
   grant **viewer** access to this preview/project; do not disable deployment
   protection and do not create a public bypass.
3. In Vercel, open the deployment for commit `1c5657a`, then open the project
   **Settings → Environment Variables**. Filter to **Preview** and, if shown,
   branch `codex/audited-catalog-preview`.
4. Confirm the presence and Preview scope (not their secret values) of the
   required Supabase variables. For `NEXT_PUBLIC_SUPABASE_URL`, inspect only
   enough to verify its hostname is exactly
   `hdywzivrbtoskxgcsbze.supabase.co`. Do not copy/download service-role keys,
   encryption keys, session secrets, or other values.
5. Confirm no branch-specific Preview override points `NEXT_PUBLIC_SUPABASE_URL`
   elsewhere. The deployed code will fail closed when `VERCEL_ENV=preview` and
   this URL has a different project ref.

Once those steps are recorded and staging is healthy, resume the hosted tests
in the order already listed under **Hosted test attempt and blockers**. Use
only fresh `example.invalid` identities and do not send Sam Martin an
invitation.

## 2026-12-07 active-staging verification

### Verified

- `pcsn-staging` (`hdywzivrbtoskxgcsbze`) reports `ACTIVE_HEALTHY` in the
  authenticated Supabase CLI. No production database was contacted.
- `supabase migration list --linked` reports exact local/remote parity for
  every migration from `001` through `025`; no migration was applied.
- GitHub deployment status confirms the exact Preview URL for `1c5657a` as
  `https://pcsn-patient-assistance-6atztceoq-pcsn.vercel.app`.
- That exact deployment loaded in the browser, showed the explicit staging
  banner, and successfully created/authenticated the fictional staging
  patient `pcsn.stage.patient-a.20261207b@example.invalid`. This executes
  `createServiceClient`, which calls the Preview URL guard before accessing
  Supabase. Therefore the deployed Preview has a URL which resolves to the
  required staging project ref; a different Supabase project URL would fail
  closed before account creation.
- Patient A began a saved intake, signed out, and fictional Patient B
  (`pcsn.stage.patient-b.20261207@example.invalid`) was created in a fresh
  session. Patient B's dashboard displayed **No application is linked yet**,
  not A's saved application. This is positive browser evidence for
  patient-owned dashboard/draft isolation.
- While authenticated as Patient B, direct navigation to `/admin` redirected
  to `/admin/login`; no volunteer dashboard data was rendered.

### Environment-configuration conclusion

The actual secret values were not read or copied. The successful server-side
signup is runtime proof that Preview's `NEXT_PUBLIC_SUPABASE_URL` passed the
deployed fixed-ref guard (`hdywzivrbtoskxgcsbze`). The user-visible staging
banner and successful staging Auth flow corroborate it. This does **not**
independently prove the scopes/values of every server-only Preview secret;
perform the Vercel Dashboard name/scope inspection described above before a
formal launch sign-off.

### Remaining hosted-test blockers

1. Patient A currently has only a saved in-progress intake. Completing a
   submitted application and protected-document upload would create the
   necessary record for normal-browser download testing.
2. No approved synthetic volunteer administrator session is available in this
   browser. It is needed for authorized document download, the admin-side
   isolation checks, and the `status`/`preflight` calls for Sam Martin's
   staging invitation endpoint. No invitation action was requested or sent.
3. Consequently, caregiver invitation acceptance, expiration, reuse
   rejection, post-revocation access denial, real encrypted-document download,
   and direct deployed RLS/grant inspection are still pending. Migration parity
   confirms migration 025 is deployed, and local tests cover its intended RLS
   policy/grants, but this is not a substitute for a remote policy query.
4. A schema-only `supabase db dump` attempt did not yield usable output after
   the required database container download; it did not read application data
   or modify staging.

### Safe continuation

Use the existing approved synthetic volunteer administrator's credentials to
sign in at the exact Preview URL. Then:

1. Complete only a fictional Patient A submission and upload a harmless
   synthetic document.
2. Verify volunteer download succeeds in a normal browser and that Patient B,
   anonymous users, and arbitrary/cross-submission URLs are denied.
3. Create a third fictional caregiver identity; exercise invitation acceptance,
   second-use rejection, revocation, and post-revocation denial.
4. As an administrator, call the invitation endpoint's `status` and
   `preflight` actions for `sam.martin@pcsnetwork.org`; record only the result,
   never the token or secret values. Do not call `send` without explicit
   approval.

## 2026-12-07 staging administrator recovery check

The repository's configured administrator email was checked against the active
staging database with a read-only yes/no query. It has all of the following:

- a Supabase Auth identity;
- an `admin_roles` row with role `admin`; and
- an established `volunteer_credentials` password record.

No password, hash, salt, user identifier, token, or patient data was read,
created, changed, or displayed. A replacement synthetic administrator is not
needed.

### Secure self-service sign-in/recovery

Use the exact current Preview deployment, never a production URL:

1. Open `https://pcsn-patient-assistance-6atztceoq-pcsn.vercel.app/admin/login`.
2. Enter the existing staging administrator email and the current volunteer
   password. Do not enter a patient password or share a password in chat.
3. If the password is unknown, open
   `https://pcsn-patient-assistance-6atztceoq-pcsn.vercel.app/admin/forgot-password`
   and submit the existing staging administrator email. This action sends an
   email, so the administrator must perform it deliberately.
4. On Preview, delivery is restricted to `STAGING_TEST_EMAIL_RECIPIENT` and
   the volunteer allowlist. If no email arrives, do not create a second
   account or weaken protection: inspect only the names/scopes of those Preview
   variables in Vercel and confirm that the administrator address is the
   designated staging recipient.
5. Open the received HTTPS reset link and choose a new unique password with at
   least 10 characters, one uppercase character, one lowercase character, and
   one number. The one-time link expires after 30 minutes and is consumed
   atomically.
6. Return to the login URL and sign in. Do not use the reset link again.

The established volunteer-password record means the portal's dedicated
volunteer recovery path applies; its separate Supabase Auth identity does not
require a second password reset. Do not create or send a Sam Martin invitation
as part of this recovery process.

### Preview recovery delivery confirmation

The original Preview UI used the same generic completion text for all
syntactically valid requests. That privacy-preserving behavior made it
impossible for the explicitly configured staging recipient to tell whether
Resend accepted the message.

The branch now returns a `delivery` status only when all of these are true:

1. the deployment is Vercel Preview;
2. the address is the configured `STAGING_TEST_EMAIL_RECIPIENT`; and
3. the mail provider accepted the reset request.

The page renders **Reset email accepted for delivery** only for that result,
and identifies the expected subject: **Reset your PCSN volunteer portal
password**. A provider failure shows **could not confirm**; it does not claim
that a message was sent. Production, unapproved Preview addresses, and unknown
addresses continue to receive the generic non-enumerating response.

Verification: `node --test tests/volunteer-password-reset.cjs` (13 passing),
`npm run typecheck`, and `npm run lint` all passed locally.

### Approved-address status and portal routing

The same Preview-only response now returns `approval: approved` or
`approval: not_approved` only for the configured staging recipient. It never
discloses approval state for arbitrary addresses, preserving the portal's
account-enumeration boundary. The recovery page explains that the volunteer
portal is only for volunteers working with PCSN; volunteers who need access
must ask a PCSN portal administrator to approve their work email. It also
links people seeking help with medical, medication, or other financial costs to
`/patient/login`, where they can create a patient account and submit an
application.

### 2026-12-08 Preview reset-mail diagnosis

The active browser URL `https://pcsn-patient-assistance-j93x6q5x8-pcsn.vercel.app`
was verified as a successful Vercel Preview deployment of commit
`042e561cc9570ab8af9fb7b2a8d699d1dfc8e46a`, not this branch's recovery work.
Its deployed `app/api/admin/forgot-password/route.ts` is the prior generic
implementation: it suppresses delivery errors and always returns `{ ok: true }`.
It therefore cannot show whether the provider accepted a reset request and is
not suitable for diagnosing the missing staging message.

The recovery-confirmation work is deployed separately as the successful
Preview for commit `06a91bf` at
`https://pcsn-patient-assistance-43rrz8gw1-pcsn.vercel.app`. The Vercel
Preview environment configuration must be present *before* a deployment is
built; changing an environment variable does not retrofit an existing build.
Create a new Preview deployment from `codex/audited-catalog-preview` after
confirming the staging-only variable names/scopes, then use that deployment's
forgot-password page. Do not resend a recovery email until the page is known
to be the confirmation-enabled build. No additional email was sent during
this diagnosis, and production was not accessed or changed.

### 2026-12-08 Preview reset-link correction

The reset-password form returned a server `503` after the provider had
accepted a recovery email. A read-only staging check confirmed that
`volunteer_credentials` has the required password columns and that
`service_role` has both `SELECT` and `UPDATE`; this was not an RLS or missing
migration issue.

The recovery route had instead formed legacy volunteer links from
`NEXT_PUBLIC_APP_URL`. In Preview that value can refer to an earlier ephemeral
deployment, causing a reset submitted from the email link to hit a different
server build. The route now uses Vercel's server-provided `VERCEL_URL` for
Preview links and continues using the configured canonical URL outside
Preview. It never trusts a request Host header. The added test verifies that a
Preview recovery URL stays on the deployment that issued it.

Local verification after the change: `node --test
tests/volunteer-password-reset.cjs` (14 passing), `npm run typecheck`, and
`npm run lint`. A newly deployed Preview and a newly requested link are
required before retesting; do not reuse the prior link.

### 2026-12-08 hosted staging administrator checks

An established staging volunteer administrator successfully signed in to the
staging Preview deployment `https://pcsn-patient-assistance-41dpgi41b-pcsn.vercel.app`.
The UI visibly identified the environment as **STAGING / TEST ENVIRONMENT**.

- Sam Martin preflight was run through the administrator dashboard using only
  `sam.martin@pcsnetwork.org`; no invitation was sent. Result: **This staging
  identity is not authorized as a volunteer administrator.** The configured
  Preview volunteer allowlist must be corrected before Sam can be preflighted
  as an approved volunteer or invited.
- A normal-browser download of an existing synthetic patient's protected PDF
  packet succeeded through the authenticated administrator dashboard. This is
  positive hosted evidence for normal volunteer packet access; no real patient
  data was used.

Still outstanding hosted checks: negative protected-download attempts as an
anonymous user and an unrelated patient, caregiver invitation acceptance,
expiration, reuse prevention, revocation, and post-revocation denial. These
require a dedicated synthetic caregiver account and a submitted synthetic
patient record with a direct uploaded protected document. No production system
or data was accessed or modified.
