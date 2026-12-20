# CyberSpace private progress and profile · reviewed-source candidate

This builds on the live compact account slice (PR38 / merge `f6d489fa9c3c8c7b5f679879c2b65cc24e9b210f`). It is separate backend and ownership work; no Supabase schema/function/flag has been installed by this agent.

## Identity and private transport

On a successful existing product-password + provider OTP verification, the server records the provider-confirmed UUID and provider access JWT inside its existing encrypted opaque member envelope. No provider JWT/refresh token is returned as a plaintext field, logged or put in a URL. The frontend receives only the verified UUID and capability booleans. On restore/private operation the server checks `/auth/v1/user` and the existing verified-product-session RPC. An 8-hour learning entitlement is NOT an 8-hour provider JWT: expired/invalid provider access requires fresh sign-in for private records. There is deliberately no silent email or invented refresh flow. Sign-out calls provider local-session logout before clearing the member ticket; already unauthorized sessions can clear locally; provider outages do not report false revocation success.

Private operations remain under the fixed product Edge Origin/path/provider/proof boundaries. The existing account request bound remains16KiB; project operations alone allow a512KiB envelope, and actual progress JSON is limited256KiB. All requests are POST/no-store. Authenticated responses are never service-worker cached: root retirement worker has no fetch handler; the learning worker owns only its static asset allowlist/scoped learning path; the account endpoint is a different origin and project requests are POST. Browser records remain accessible to people with the same OS/browser profile; per-user namespaces are not a local machine confidentiality guarantee.

## Product-owned SQL

Candidate: `supabase/migrations/20261220000100_adiguncyberspace_private_projects.sql`.

Prerequisites: existing `adiguncyberspace_private` account namespace, product membership, verified-session helper and installed worker proof from baseline `20261213000200`. New objects are only `adiguncyberspace_private.learning_projects`, `adiguncyberspace_private.user_profiles`, and one public prefixed RPC `adiguncyberspace_private_projects`. Both tables enable RLS and deny direct access. The RPC requires worker proof + live verified product session and derives every owner from `auth.uid()`; it accepts no client owner/email. List/read/write/delete/profile operations filter by this owner. Projects use expected versions,100-per-owner quota and256KiB bounded JSON; foreign IDs do not expose another account. Profile supports display name and a small validated PNG/JPEG/WebP thumbnail; no SVG/external-image URLs. The UI resizes an explicitly selected local image to96px before an explicit save. The original source image is not uploaded.

Central preflight must check exact migration version/history and exact object absence, existing helper/role signatures, baseline bytes, and available object dependency state. Do not repair global Auth/history or alter other product schemas. Apply only through the root-reviewed provider channel under the normal migration lock. This source is not proof the timestamp is still absent on the provider.

## Default-off activation

`ADIGUNCYBERSPACE_PRIVATE_STORAGE_ENABLED` defaults false. The Edge adapter sets the capability only for exact string `true`. Private project operations fail closed until it is enabled. Frontend cloud/profile controls require a verified private identity plus this server capability; no button claims saving succeeded before durable server acknowledgement. Root must apply/review SQL, deploy the exact source, verify both accounts/provider roles and only then enable the product-owned flag. Legacy opaque entitlement tickets can still access learning until their established expiry, but cannot identify a private project owner; fresh sign-in is needed.

## Device ownership and existing drafts

Root workspace answers/bookmarks/investigation summaries, retained learning progress, case storage and guided-course completion use product+stable UUID names. Old unowned keys are preserved as guest drafts. New accounts start empty; adoption is an explicit choice and refuses to overwrite an existing account draft. Source changes are made in `learning-source/app` and rebuilt into `public/learning`, not just patched generated output. Account changes reset selected answer/workspace state and invalidate old import results. Volatile terminal files, command history, transcript and unfinished command are separately retained per owner within the page; one account never receives another owner’s active terminal. A same-owner access refresh does not rebuild the native canvas. Before an explicit account change, the user must confirm discarding unfinished native form entries or cancel to save/download first. Full timed-expiry native-iframe draft preservation still requires acceptance; no completion claim is made for unsaved forms. Native project/case downloads remain distinct from cloud progress snapshots; case evidence bundles are not automatically uploaded.

## Verification

-85 Node tests pass in the current candidate, including actual identity/provider checks with synthetic transports, optimistic project operations and device namespace/adoption regression tests.
-12 mocked-provider browser journeys verify native workspace A/B separation, explicit guest adoption, cloud acknowledgement, profile/terminal separation, retained terminal drafts and default-off capability; these are not real Supabase account acceptance.
-390 learning checks pass (one existing skip), preserving original source content/behaviour.
-Actual isolated PostgreSQL16 execution passes ACL/anonymous/direct-table denial, two synthetic users’ direct-ID CRUD isolation, version conflicts, profile isolation and revoked-session denial. It uses no real provider users/secrets/history; it is not the final two-real-account Supabase acceptance.
-The live UI38 receipt independently verifies exact release+six public asset hashes and12 real-origin browser/cache-path checks, with only account responses mocked. These live receipts do not certify this new backend.

Remaining acceptance: peer code review; provider preflight/install/function deployment; flag-off/flag-on behaviour; two real owner-controlled accounts; real registration/login/recovery/email retry evidence; avatar/save/reopen, offline/expiry and unsaved-native-work handling. No full account rollout completion claim is made before those gates.
