---
id: 3
type: story
title: "Sandy sees live ETAs for the remaining stops"
parent: epic-onboard-live-etas
covers: [E01-REQ-10, E01-REQ-11, E01-REQ-12, E01-REQ-13, E01-REQ-14]
invariants: [INV-4, INV-7]
context: [_bmad-output/initiative-trains/research/data-sources-2026-12-20.md]
after: [2]
refined: true
hitl: true
risk: low
---

# Sandy sees live ETAs for the remaining stops

## Description

Sandy picks a service and sees each remaining calling point with its scheduled time, ETA and the update time, and the app shows that train again when Sandy reopens it the same day. Sandy checks it on a real journey.

## Requirements

- **E01-REQ-10 — ETAs:** WHEN Sandy picks a service, the Trains app shall show each remaining calling point with its scheduled time.
- **E01-REQ-10 — Estimated time:** WHEN Sandy picks a service, the Trains app shall show each remaining calling point's estimated time from RDM Service Details.
- **E01-REQ-10 — Remaining only:** The Trains app shall leave out calling points the service has already departed.
- **E01-REQ-11 — Data age:** The Trains app shall show the time of the last RDM update beside the ETAs.
- **E01-REQ-12 — Fresh on open:** WHEN Sandy opens or refreshes the service view, the Trains app shall fetch the current ETAs from RDM.
- **E01-REQ-13 — Remember the train:** WHEN Sandy reopens the app on the same day, the Trains app shall show the service Sandy last picked.
- **E01-REQ-14 — Cancelled:** IF a calling point is cancelled, THEN the Trains app shall show "cancelled" in place of its time.
- **E01-REQ-14 — No estimate:** IF a calling point has no estimate, THEN the Trains app shall show "delayed" in place of its time.
- **E01-REQ-09 — RDM down:** IF RDM fails while fetching ETAs, THEN the Trains app shall say that live data is unavailable.

## Invariants & Boundaries

- Binding invariants: `INV-4` (never act for Sandy), `INV-7` (show data age), `INV-2` (Sandy only), `INV-5` (Avanti only)
- Must not change: the service finder from story 2.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-10 | Service Details stub, 2 stops departed, 4 remaining | 4 rows: station, scheduled, estimated | Automated test |
| E01-REQ-11 | Any successful fetch | Update time shown beside ETAs | Automated test |
| E01-REQ-12 | Refresh with changed stub ETAs | New ETAs and new update time | Automated test |
| E01-REQ-13 | Pick, reload same day; reload next day | Same service; next day, the finder | Automated test |
| E01-REQ-14 | Stub stop cancelled; stub stop "Delayed" | "cancelled"; "delayed" | Automated test |
| E01-REQ-09 | Service Details stub returns 500 | "Live data unavailable" | Automated test |

Verify: On a real Avanti journey Sandy picks the train and sees an ETA and update time for every remaining stop, on phone and laptop.

## References

- parent — _bmad-output/initiative-trains/tickets/epic-onboard-live-etas/epic-onboard-live-etas.md, section Requirements
- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, section Journeys (UJ-3)
- research — _bmad-output/initiative-trains/research/data-sources-2026-12-20.md, section Sources

## Notes

- Sandy's step: the on-board check on a real journey closes the epic's last Done when line.
