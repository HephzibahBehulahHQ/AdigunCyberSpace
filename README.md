# AdigunCyberSpace

An independent cyber learning product: a landing page and fixed Studio, owned and deployed by this repository.

## Studio

- Nine structured paths and 21 curriculum modules.
- Nineteen registered learning labs, plus CyberSpace's original evidence, access-control, connection and integrity exercises.
- Seventy curated quiz questions and twelve game modes with 62 authored prompts, including the Caesar decoding game.
- Original case investigations, local evidence workspaces, guided lessons, Network/PLC Python model and generated scenario banks.
- A searchable library combining 185 source references with 176 archive-file metadata records. These are not 176 verified unique books or redistribution permissions. The reviewed Introduction to Linux PDF and its notice remain bundled; other books use legitimate edition-discovery links.
- Local subnet/SHA-256 tools and 154 external tool reference records. Native tool references are not executable browser scanners.
- Local answers, bookmarks, progress export and import. Existing exported Cyber Learning progress can be imported without uploading the file; existing differing progress is not silently overwritten.

The outer Studio stays fixed. Navigation, canvas contents and inspector scroll independently; side panels can be closed and reopened. Common operating controls support English, German, Yoruba and Nigerian Pidgin. Authored lessons/books retain their source language.

## Accounts and trial

The Studio uses the existing independent `adiguncyberspace-accounts` Supabase Edge Function. It supports registration, email-code verification, sign-in, product-password reset and sign-out. A server-issued guest lease lasts four minutes; reloading the same installation does not restart that lease. The UI closes Studio activities on expiry and preserves local work. No Global account page or Global asset is loaded.

This is a static educational application. The trial controls access through its supported UI; static source assets are not confidential. Account secrets and password proofs remain server-side. Bearer tickets returned by the product transport are stored only under this product's origin. Never put passwords, email codes or tickets in issues or chat.

## Ownership and build

`learning-source/` contains the migrated source formerly hosted under Global's `apps/pentest-source/`. It is now owned here. `public/learning/` contains the self-contained browser bundle and pinned local Python runtime, including licence notices. The migrated desktop source is preserved, but this release's browser verification does not certify native Windows/WSL/Kali execution.

Build from this checkout:

```sh
python -m pip install Pillow==11.3.0
python learning-source/core/build_app.py --out public/learning
python scripts/build-catalogue.py
node --test tests/*.test.mjs
node scripts/build-public.mjs
```

Run the migrated Python suite from `learning-source/`: `python -m unittest discover -s tests`.

GitHub Actions publishes only the reviewed `dist-public` allowlist to Pages. Archive PDFs, source code, account backend files and unknown public files are not included. Native learning runtime assets must match the generated SHA-256 manifest. The build never fetches the Global repository.

Generated case numbers reuse four procedural templates; they are not hundreds of thousands of independently authored lessons or live target machines. Browser network/PLC models are simulations. The original film is a genuine recording of the browser labs; no remote security activity is claimed.
