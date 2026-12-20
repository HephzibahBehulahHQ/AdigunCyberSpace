# Provider expiry hardening

New identified sessions use the earlier of the existing eight-hour maximum and the provider's numeric expiry. Missing, malformed or expired provider metadata cannot issue a private identity session. The sealed envelope retains the provider deadline; neither the token nor its claims are exposed to the browser.

Restoration of already-issued identified tickets also applies a shortening deadline from the server-held provider JWT when the older envelope has no provider deadline. Claims never establish membership: live provider user confirmation and the product's verified-session helper still run first. Revoked or expired identified sessions clear their sealed ticket instead of appearing signed in without an owner. Provider outages preserve the ticket for retry, and actual Retry-After metadata is retained through the transport.

The guest four-minute ledger, product password rules, email provider, provider limits, cloud activation and front-end interface are unchanged. Existing entitlement-only legacy tickets remain unable to identify a private project owner. No database migration or production provider deployment was performed by this agent.

Targeted tests exercise provider expiry at90seconds and above eight hours, missing/string/null/expired metadata, actual sealed issuance/restoration, revoked identity, retryable503/429, and no plaintext token response. These are isolated fixtures, not two-real-account Supabase acceptance.
