# Six-Studio expansion

This release preserves the existing learning paths, original authored quiz/game banks, Python case engine and network/PLC workbench. It adds a shared fixed-shell Studio selector and eight new browser evidence families:

| Studio | New families |
| --- | --- |
| Blue Team/SOC | Authentication burst thresholds; message-context verification |
| Network & Systems | First-match firewall rules; DNS cache lifetime |
| Web Security | Object ownership; session expiry and revocation |
| DFIR & Evidence | Custody-record gaps; TCP packet timelines |

Each area has 100,000 addressable seeded cases across its two authored families. IDs use `security-families-v2`, so earlier Python case IDs/versions are not reassigned. Every case includes a briefing, prerequisites, supplied evidence, two graded tasks, a hint, explanations, an official background source and a portable report. Validation enumerates every address and checks unique answer choices and the correct answer's membership.

Attempted means some tasks are incomplete. Completed means all tasks were answered but not all passed. Passed means every task check passed. The local home-lab journey additionally requires an imported corrected receipt before it can count as complete/passed. These statuses are local learning records, not certification or proof of a user's identity.

DFIR can decode bounded classic PCAP headers and hash a local working copy. No file is uploaded. Unsupported link formats/PCAPNG and truncated packets produce explicit errors.

Home Lab includes an actual two-service Docker package. The initial gateway cannot reach the private API; the correction attaches only the gateway to the service network. The package and correction were exercised in Docker on Linux, and the test checks a real local HTTP result before and after the network change. The backend has no host port. No cloud environment is provisioned, and a learner must install their own Docker/Compose/Python prerequisites. The packet fixture is constructed synthetic documentation traffic, not a real user's capture.

The 24 supplementary quiz questions are original teaching questions, linked to relevant official references. Together with the original 70, the curated bank has 94 questions. This count remains separate from generated-case capacity.
