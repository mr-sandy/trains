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
refined: true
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

## Requirements

- **E01-REQ-01 — Hosted:** The Trains app shall serve its web app and API over HTTPS at trains.cormie.com.
- **E01-REQ-02 — Sign in:** WHEN Sandy submits the correct password, the Trains app shall start a Sandy session.
- **E01-REQ-03 — Wrong password:** IF Sandy submits a wrong password, THEN the Trains app shall refuse sign-in and start no session.
- **E01-REQ-04 — No session, no data:** IF an API request has no valid Sandy session, THEN the backend shall return an unauthorised status and no data.
- **E01-REQ-05 — Phone and laptop:** The Trains web app shall show every screen at phone and laptop widths without horizontal scrolling.
- **E01-REQ-06 — List services:** WHEN Sandy enters a station and a time of day, the service finder shall list the Avanti services calling there in that window, from RDM.
- **E01-REQ-07 — Avanti only:** The service finder shall leave out every service not run by Avanti West Coast.
- **E01-REQ-08 — None found:** IF no Avanti service matches, THEN the service finder shall say that none was found.
- **E01-REQ-09 — RDM down:** IF RDM returns an error or no answer, THEN the Trains app shall say that live data is unavailable.
- **E01-REQ-10 — ETAs:** WHEN Sandy picks a service, the Trains app shall show each remaining calling point with its scheduled and estimated times.
- **E01-REQ-11 — Data age:** The Trains app shall show the time of the last RDM update beside the ETAs.
- **E01-REQ-12 — Fresh on open:** WHEN Sandy opens or refreshes the service view, the Trains app shall fetch the current ETAs from RDM.
- **E01-REQ-13 — Remember the train:** WHEN Sandy reopens the app on the same day, the Trains app shall show the service Sandy last picked.
- **E01-REQ-14 — Cancelled or no estimate:** IF a calling point is cancelled or has no estimate, THEN the Trains app shall show "cancelled" or "delayed" in place of a time.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **1** | Deployed app with sign-in; API refuses session-less calls | E01-REQ-01..05 | INV-2 | – |
| **2** | Service finder: station + time → Avanti services from RDM | E01-REQ-06..09 | INV-1, INV-3, INV-5 | – |
| **3** | Pick a service → live ETAs with update time, remembered for the day | E01-REQ-10..14 | INV-4, INV-7 | – |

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

- Decision: 2026-12-20 — No epic PRD: the initiative PRD (UJ-3) and invariants settle E01; personal stakes, so no UX or architecture companion. The stack follows gigbuddy (/Users/sandy/dev/gigbuddy).
- Decision: 2026-12-20 — OQ-4 for E01: Sandy sets the trains password at setup using the gigbuddy login pattern; the apps hold no shared secret. Unifying login is parked at initiative level.
- Decision: 2026-12-20 — Subdomain is trains.cormie.com.
- Decision: 2026-12-20 — E01-REQ-13 (remember the train for the day) kept, read from UJ-3.
- Decision: 2026-12-20 — Sign-in and hosting is its own story (1) because it can be checked alone and does not wait for RDM approval; stories 2 and 3 share code and run in order.
- Waits on RDM approval because: RDM data is needed for CAP-2 and CAP-3; applied 2026-12-20, up to 3 working days. Hosting and login work does not wait.
