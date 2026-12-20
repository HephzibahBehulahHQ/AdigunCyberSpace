# Cross-product account rollout · CyberSpace first review slice

Reference: owner-approved direction in `hallo/account-login-proposal`, used as documentation only. No runtime dependency on hallo. This first slice adapts the existing theme to a compact ~420px native dialog, split sign-in/create/recovery/code screens and translated interface text (EN/DE/YO/PCM). Credentials and OTP still use the real existing product endpoint, not demo code.

Closing/reopening or refreshing preserves the existing opaque challenge without requesting another email. Passwords/code field text is cleared when closing. Duplicate sends are blocked; unknown provider cooldown is no longer labelled as a guessed minute. A real `Retry-After` header, when available, supplies the retry message. The backend currently does not expose every provider retry cause/time, so no complete OTP-delay diagnosis is claimed.

Browser fixture checks use mocked responses only: 14 checks across four languages and 320/390/1280 widths, Escape/focus return and challenge persistence with no duplicate mail. They do not prove real mail delivery or cross-account privacy. Existing 75 Node tests passed before additional backend work; the new client regression tests supplement that baseline.

## Honest account/storage boundary

The currently deployed entitlement service does not provide stable owner identity or private project CRUD. Existing learning progress uses browser-profile storage, not account-owned cloud storage. This UI therefore states that boundary and offers no fake profile-upload or cloud-save button. Two-account authorization and native-progress save/reopen are NOT certified by a popup test.

Further source work will add reviewed stable provider identity, per-user progress storage with explicit legacy/guest adoption, and product-owned private project API/migration. Backend installation must be coordinated centrally and independently verified before activation/completion. Existing source-only candidate/historical documents are not evidence of this new rollout being deployed.

No real email, SQL installation, provider setting, account creation or secret changed during this first review slice. A complete product gate remains open until real identity/ownership, profile, recovery, save/reopen and two-account tests pass. Other assigned products remain read-only pending this gate.
