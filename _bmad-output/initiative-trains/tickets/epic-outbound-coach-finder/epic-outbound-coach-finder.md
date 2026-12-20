---
type: epic
title: "Outbound coach finder"
parent: initiative-trains
covers: [CAP-5]
okrs: [OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5]
sources:
  - _bmad-output/initiative-trains/initiative-trains.md
  - _bmad-output/initiative-trains/prd-trains/prd-trains.md
companions: []
after: [epic-onboard-live-etas]
refined: false
risk: high
---

# Outbound coach finder

## Description

While booking in Clarity a few days ahead, Sandy enters a date and optional morning, afternoon or evening on a laptop and sees the Avanti departures with their coach count and unreserved coaches (UJ-1). An 11-car Pendolino has C, G and U unreserved; a 9-car one has only C. Conditional on the formation spike (OQ-2).

## Outcome

Sandy picks an outbound train with three unreserved coaches, with a coach count shown for at least 50% of listed Avanti departures (OKR-2 Passable).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-2 | Share of listed Avanti departures (planning date ≥ 2 days ahead) that show a coach count | 0% | ≥ 50% | ≥ 80% | ≥ 95% | App logs per search; read monthly | – |

## Invariants

- **INV-1 — Free data only:** The Trains app shall use only free data sources.
- **INV-2 — Sandy only:** The Trains backend shall return data only to a request with a valid Sandy session, using the single-user login pattern from gigbuddy and jello.
- **INV-3 — Read-only:** The Trains app shall only read from external systems.
- **INV-4 — Never act for Sandy:** The Trains app shall not book, reserve or send anything on Sandy's behalf.
- **INV-5 — Avanti only:** The Trains app shall list and track only Avanti West Coast services.

## Done when

- Sandy enters a date ≥ 2 days ahead and an optional part of day, and sees a list of Avanti departures with coach count and unreserved coaches where known (CAP-5).
- The app logs coverage per search, and OKR-2 reads ≥ 50% at the first monthly read.
- The app never books or reserves in Clarity or with Avanti (INV-4).

## Boundaries

- Non-goal: typed-in departure times; Sandy wants a list.
- Non-goal: booking or reserving anything (INV-4).
- Parked: a log of coach counts Sandy saw, and measuring the feed's accuracy.
- Touch point: NWR Train Allocation (Kafka) — planned formation; owner: epic-outbound-coach-finder.
- Touch point: service finder (CAP-2) — consumed; owner: epic-onboard-live-etas.

## References

- parent — _bmad-output/initiative-trains/initiative-trains.md, sections Capabilities, OKRs
- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, sections Journeys (UJ-1), Epic map (E03), Deferred decisions and risks

## Notes

- Decision: 2026-12-20 — Waits on epic-onboard-live-etas for the hosted app, login and RDM service finder.
- Open question: OQ-2 — Does the NWR allocation feed carry Avanti services, how far ahead, how accurately? Owner: data spike, before this epic starts. If not, drop this epic and consider the parked coach log.
- Open question: RDM Live Departure Board looks only about 2 hours ahead; listing departures for a date days ahead may need a timetable feed. Owner: data spike, before E03 starts.
