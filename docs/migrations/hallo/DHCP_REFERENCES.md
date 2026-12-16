# Retained DHCP planning guidance

The donor's DHCP Pool and DHCP Scope entries were explanatory notes rather than executable address-allocation tools. Both exact formulas and guidance are retained inside the existing `topic-dhcp` knowledge record. This adds no duplicate topic, server configuration, lease allocation, network request or fake execution control. The knowledge catalogue remains at 624 records.

`METHOD_REFERENCE_MANIFEST.json` records both source-to-target mappings. Existing protocol-reference data stays intact. The notes are searchable by their source names and readable/exportable using the existing knowledge interface. Original text keeps its source language; the Studio controls remain available in EN/DE/YO/PCM.

`SOURCE_PROVENANCE.json` preserves the upstream source identity reported by hallo's inventory, without accessing the original upstream repository. The exact original rights note remains in `ORIGINAL_SOURCE_RIGHTS.md`; it grants no blanket licence to third-party material and excludes commercial PDFs.

Data tests verify both exact notes and the unchanged record count. Browser tests verify search, reading, no duplicate cards/fake execution, four languages/themes and fixed desktop/mobile layout. Account responses are mocked for UI checks only; these tests do not establish a real sign-in flow. The browser check runs in required build CI using the existing pinned browser setup.

## Reproducible home-lab base image

CI pulls from Docker Hub failed with HTTP 429 before the unchanged segmentation journey could run. The Dockerfile now uses the public ECR Docker Official Images mirror for the same Python 3.12 slim image. The manifest bytes were downloaded over verified HTTPS and independently hashed to the unchanged pinned digest `sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016`. No image version, lab behavior, container permissions or test acceptance criteria changed. No registry account or paid service is required.
