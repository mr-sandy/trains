---
type: epic
title: "On-board live ETAs"
parent: initiative-trains
covers: [CAP-1, CAP-2, CAP-3]
okrs: []
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-7]
sources:
  - _bmad-output/initiative-trains/initiative-trains.md
  - _bmad-output/initiative-trains/prd-trains/prd-trains.md
companions: []
after: []
refined: false
risk: medium
---

# On-board live ETAs

## Description

Sandy tells Trains which Avanti service Sandy is on and sees live ETAs for each remaining calling point, on phone or laptop (UJ-3). This epic also lays down the app's foundations: hosting at a cormie.com subdomain, Sandy's single-user login, and RDM data access that E02 and E03 reuse.

## Outcome

Sandy, on board, sees an updated ETA and its update time for every remaining station on the train Sandy is on.

## OKRs

No OKR moves here; this epic builds CAP-1 and CAP-2, which E02 and E03 reuse to move their OKRs.

## Invariants

- **INV-1 — Free data only:** The Trains app shall use only free data sources.
- **INV-2 — Sandy only:** The Trains backend shall return data only to a request with a valid Sandy session, using the single-user login pattern from gigbuddy and jello.
- **INV-3 — Read-only:** The Trains app shall only read from external systems.
- **INV-4 — Never act for Sandy:** The Trains app shall not book, reserve or send anything on Sandy's behalf.
- **INV-5 — Avanti only:** The Trains app shall list and track only Avanti West Coast services.
- **INV-7 — Show data age:** The Trains app shall show the time of the last update beside every live ETA and platform.

## Done when

- The app runs at a cormie.com subdomain, and a request without a valid Sandy session gets no data (CAP-1, INV-2).
- Sandy lists Avanti services by station, date and time of day from RDM, and no other operator appears (CAP-2, INV-5).
- On a real journey, Sandy picks the service and sees an ETA with its update time for each remaining calling point, on phone and laptop (CAP-3, INV-7).

## Boundaries

- Non-goal: platform watch (E02) and coach counts (E03).
- Non-goal: paid feeds, including Realtime Trains (INV-1).
- Touch point: RDM Live Departure Board / Service Details (REST) — departures and ETAs; owner: epic-onboard-live-etas.
- Touch point: gigbuddy/jello single-user login pattern — reused for INV-2; owner: epic-onboard-live-etas.

## References

- parent — _bmad-output/initiative-trains/initiative-trains.md, section Capabilities
- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, sections Journeys (UJ-3), Epic map (E01)

## Notes

- Open question: OQ-4 — One login across cormie.com apps, or at least one shared password? Owner: Sandy, settle when setting up the trains login.
- Waits on RDM approval because: RDM data is needed for CAP-2 and CAP-3; applied 2026-12-20, up to 3 working days. Hosting and login work does not wait.
