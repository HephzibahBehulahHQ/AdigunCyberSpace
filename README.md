# AdigunCyberSpace

An independent cyber learning product: a landing page and fixed Studio, owned and deployed by this repository.

## Studio

- Nine structured paths and 21 curriculum modules.
- Nineteen registered learning labs, plus CyberSpace's original evidence, access-control, connection and integrity exercises.
- Ninety-four curated quiz questions and twelve game modes with 62 authored prompts, including the Caesar decoding game.
- Original case investigations, local evidence workspaces, guided lessons, Network/PLC Python model and generated scenario banks.
- A searchable library combining 191 source references with 176 archive-file metadata records. These are not 176 verified unique books or redistribution permissions. The reviewed Introduction to Linux PDF and its notice remain bundled; other books use legitimate edition-discovery links.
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
python -m pip install -r learning-source/requirements-app-build.txt
python learning-source/core/build_app.py --out public/learning
python scripts/build-catalogue.py
node --test tests/*.test.mjs
node scripts/build-public.mjs
```

Run the migrated Python suite from `learning-source/`: `python -m unittest discover -s tests`.

GitHub Actions publishes only the reviewed `dist-public` allowlist to Pages. Archive PDFs, source code, account backend files and unknown public files are not included. Native learning runtime assets must match the generated SHA-256 manifest. The build never fetches the Global repository.

Generated case numbers reuse four procedural templates; they are not hundreds of thousands of independently authored lessons or live target machines. Browser network/PLC models are simulations. The original film is a genuine recording of the browser labs; no remote security activity is claimed.

## Six connected Studios and local home labs

The Studio selector now separates Learn & Practise, Blue Team/SOC, Network & Systems, Web Security, DFIR/Evidence and Home Lab. The original Python scenario banks remain unchanged. Eight new deterministic security families use the separate `security-families-v2` identity: 100,000 addressable numbered cases in each of four investigation areas, reusing two authored families per area. These are procedural variations, not independently authored remote machines.

The curated quiz bank contains 94 questions: the original 70 plus 24 original supplementary checkpoints. New investigation reports distinguish attempted, completed and passed, and share the existing local workspace export/import. DFIR additionally computes local file SHA-256 and parses untagged Ethernet IPv4/TCP headers in classic PCAP (5 MB / 10,000 packet limit; no PCAPNG or live capture).

`home-labs/segmentation/` is a reproducible local Docker exercise. The backend port is not published; the service network is internal, and the gateway is published only on IPv4 loopback. The front bridge may have Docker default egress; the supplied application contacts only its fixed training API. The package includes initial/corrected configurations, a verifier, reset instructions and an end-to-end Docker check. Container code runs non-root, read-only, with dropped capabilities. No hosted VM or paid service is provisioned. The container base image is pinned to the tested digest. Physical Windows/macOS Docker Desktop execution is not certified by the Linux test.

Run `python scripts/package-home-lab.py` before the public build. Run `python home-labs/segmentation/test_journey.py` to verify the Docker fault/correction and clean its disposable project. Download checksums are published in `downloads/segmentation-manifest.json`. Imported receipts are learner-controlled local observations, not signed remote attestations.

## Cinematic entrance

The full-screen entrance keeps the original educational connection exercise, learning overview and both owned Studio recordings behind compact accessible icon controls. Settings choose real computing footage or either original lab recording, preserve English/German/Yoruba/Nigerian Pidgin and theme controls, and respect pause/reduced-motion. Search opens existing native activity routes; protected activities retain the unchanged server-issued trial and account transport. No alternate lab or access bypass is supplied.

The silent real computing scene is independently bundled here: SHOX ART, Pexels video 41386994, under the [Pexels License](https://www.pexels.com/license/) (not Creative Commons or open-source). Its 12-second 1280×720 adaptation is not upscaled and does not depict a live attack, inference or this product's session. Source, author, licence and SHA-256 provenance are in `public/media/computing-cinema-provenance.json`. No remote product repository is required at runtime.
