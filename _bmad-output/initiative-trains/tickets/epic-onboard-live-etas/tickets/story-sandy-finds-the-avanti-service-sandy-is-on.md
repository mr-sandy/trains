---
id: 2
type: story
title: "Sandy finds the Avanti service Sandy is on"
parent: epic-onboard-live-etas
covers: [E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09]
invariants: [INV-1, INV-3, INV-5]
context: [_bmad-output/initiative-trains/research/data-sources-2026-12-20.md]
after: [1]
refined: true
hitl: true
risk: medium
---

# Sandy finds the Avanti service Sandy is on

## Description

Sandy enters a station and a time of day and sees only the Avanti services calling there, from RDM, with clear messages when none match or RDM is down. Sandy adds the RDM API key.

## Requirements

- **E01-REQ-06 — List services:** WHEN Sandy enters a station and a time of day, the service finder shall list the Avanti services calling there in that window.
- **E01-REQ-06 — Service row:** The service finder shall show each listed service's scheduled time, origin and destination.
- **E01-REQ-06 — Source:** The backend shall get the service list from the RDM Live Departure Board.
- **E01-REQ-07 — Avanti only:** The service finder shall leave out every service not run by Avanti West Coast.
- **E01-REQ-08 — None found:** IF no Avanti service matches, THEN the service finder shall say that none was found.
- **E01-REQ-09 — RDM down:** IF RDM returns an error or no answer, THEN the Trains app shall say that live data is unavailable.

## Invariants & Boundaries

- Binding invariants: `INV-1` (free data only), `INV-3` (read-only), `INV-5` (Avanti only), `INV-2` (Sandy only, from story 1)
- Must not change: sign-in from story 1.
- The RDM API key stays on the server; the browser never sees it.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-06 | Euston, 18:00, RDM stub with VT and LM services | Only VT services, each with time, origin, destination | Automated test |
| E01-REQ-07 | RDM stub with only non-VT services | No services listed | Automated test |
| E01-REQ-08 | RDM stub returns no services | "No Avanti services found" | Automated test |
| E01-REQ-09 | RDM stub returns 500 or times out | "Live data unavailable" | Automated test |
| E01-REQ-06 | Live RDM, Euston, now | Real Avanti departures listed | Sandy, after deploy |

Verify: Signed in, Sandy enters Euston and a time and sees only Avanti services; an RDM failure shows "live data unavailable".

## References

- parent — _bmad-output/initiative-trains/tickets/epic-onboard-live-etas/epic-onboard-live-etas.md, section Requirements
- research — _bmad-output/initiative-trains/research/data-sources-2026-12-20.md, section Sources

## Notes

- Sandy's step: add the RDM Live Departure Board API key to the app's secrets once RDM approves (applied 2026-12-20).
- Waits on RDM approval because: the live check needs the RDM key; building and stub tests do not wait.
- Assumption: Today only; finding a service on a future date belongs to E03 (see its Notes).
- When adding React Router, scope the SPA deep-link fallback to the S3 behaviour (e.g. a CloudFront Function); distribution-wide 403/404 errorResponses were removed in 1.1 because they turned /api/* errors into 200 index.html.
