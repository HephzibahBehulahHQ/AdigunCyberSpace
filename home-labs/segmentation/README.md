# CyberSpace Home Lab 01 — Network segmentation

A complete isolated two-service exercise. All evidence is fictional. Only the gateway is published, on IPv4 loopback. The service network has no external routing. The front bridge permits the localhost port mapping and may have Docker default egress; the supplied gateway only requests the named training API. Do not expose the port beyond your own computer.

## Prerequisites
Docker Engine/Desktop with Compose v2, Python 3, a browser, and enough disk space for the public Python base image. Docker Desktop may have its own licensing conditions; this package requires no CyberSpace subscription or cloud account. The image download occurs before the isolated containers start.

## Learn
A successful local gateway HTTP response does not prove that the private service is reachable. The gateway initially belongs only to the front network; the training API belongs only to the service network. Diagnose network membership before changing application code or publishing a private backend port.

## Start and observe
1. In this directory run `docker compose -p cyberspace-segmentation up --build -d`.
2. Open `http://127.0.0.1:8787/status`. It should show `serviceReached: false`.
3. Run `python verify.py > before.json` to record the initial fault.
4. Inspect the networks with `docker compose -p cyberspace-segmentation ps` and `docker network inspect cyberspace-segmentation_front cyberspace-segmentation_service`.

## Correct the narrow fault
Run `docker compose -p cyberspace-segmentation -f compose.yml -f compose.fixed.yml up -d`.

The overlay connects the authorised gateway to the service network. It does not publish the backend port or remove network isolation for other hosts.

## Verify and report
Run `python verify.py > after.json`. The result should show `stage: corrected` and `serviceReached: true`. Import `after.json` in CyberSpace's Home Lab Studio, answer the checkpoint questions and export the activity report. A local receipt is an observation, not a signed remote attestation.

## Reset / stop
Run `docker compose -p cyberspace-segmentation -f compose.yml -f compose.fixed.yml down --remove-orphans`, then start again with only `compose.yml` to restore the initial fault. These commands remove only this named lab's containers/networks; they do not prune images, volumes or unrelated work.

If port 8787 is already in use, set `GATEWAY_PORT` to another port from 1024–65535 and pass the same port to `verify.py --port NUMBER`. No files are uploaded by this lab.
