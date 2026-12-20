---
type: initiative
title: "Trains — personal rail travel helper"
okrs: [OKR-1, OKR-2]
sources:
  - _bmad-output/initiative-trains/prd-trains/prd-trains.md
  - _bmad-output/initiative-trains/research/data-sources-2026-12-20.md
companions:
  - _bmad-output/initiative-trains/prd-trains/prd-trains.md
after: []
risk: high
---

# Trains — personal rail travel helper

## Description

A single-user web app that gets Sandy to the unreserved coaches first on Avanti West Coast trips: live ETAs on board, the Euston platform before the public boards, and which outbound trains have three unreserved coaches. Built from the [Trains PRD](prd-trains/prd-trains.md) on free data feeds only.

## Outcome

Sandy reaches the unreserved coaches first, by picking an outbound train with three unreserved coaches and by knowing the Euston platform at least 1 minute before the public board.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 — Platform head start | Share of Euston watches where the app shows the platform ≥ 1 min before the public board | 0% | ≥ 60% | ≥ 80% | 100% | App logs when it first shows the platform and when Darwin lifts suppression; read after every 5 watches | E02 |
| OKR-2 — Coach-count coverage | Share of listed Avanti departures (planning date ≥ 2 days ahead) that show a coach count | 0% | ≥ 50% | ≥ 80% | ≥ 95% | App logs per search; read monthly | E03 |

Counter-metric for OKR-1: wrong platforms shown = 0 (owner: E02).

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | App foundation: hosting at a cormie.com subdomain and the single-user login | E01 | – |
| CAP-2 | Find a service: list Avanti services by station, date and time of day, from RDM | E01 (built), E02 and E03 (reused) | OKR-1, OKR-2 |
| CAP-3 | Live ETAs: estimated times for each remaining calling point of one service | E01 | – |
| CAP-4 | Platform watch: on-demand Darwin watch that reports a suppressed Euston platform | E02 | OKR-1 |
| CAP-5 | Coach count: the planned formation and unreserved coaches of a service | E03 | OKR-2 |

## Invariants

- **INV-1 — Free data only:** The Trains app shall use only free data sources.
- **INV-2 — Sandy only:** The Trains backend shall return data only to a request with a valid Sandy session, using the single-user login pattern from gigbuddy and jello.
- **INV-3 — Read-only:** The Trains app shall only read from external systems.
- **INV-4 — Never act for Sandy:** The Trains app shall not book, reserve or send anything on Sandy's behalf.
- **INV-5 — Avanti only:** The Trains app shall list and track only Avanti West Coast services.
- **INV-6 — No wrong platform:** IF Darwin holds no current platform for a watched service, THEN the Trains app shall show "platform not yet known".
- **INV-7 — Show data age:** The Trains app shall show the time of the last update beside every live ETA and platform.

## Done when

- Sandy, signed in on the cormie.com subdomain, picks the service Sandy is on and sees live ETAs with their update time for every remaining calling point (CAP-1, CAP-2, CAP-3, INV-2, INV-7).
- OKR-1 reads ≥ 60% (Passable) after the first 5 Euston watches, with zero wrong platforms shown (INV-6).
- OKR-2 reads ≥ 50% (Passable) at the first monthly read, or E03 is dropped with a `Dropped:` line if the formation spike finds no Avanti data.
- No request without a valid Sandy session returns data (INV-2), and the app uses no paid feed (INV-1).

## Boundaries

- Non-goal: paid data sources, including Realtime Trains (INV-1).
- Non-goal: writing to or acting in Clarity, Avanti or National Rail (INV-3, INV-4).
- Non-goal: operators other than Avanti West Coast, for now; Avanti routes to Liverpool and other cities are in (INV-5).
- Non-goal: platform watch for departures other than Euston → Glasgow.
- Parked: a log of coach counts Sandy saw on trains Sandy joined, and coach-count accuracy measurement.
- Touch point: RDM Live Departure Board / Service Details (REST) — departures and ETAs; owner: E01.
- Touch point: Darwin Push Port (Kafka) — platform including suppressed; owner: E02.
- Touch point: NWR Train Allocation (Kafka) — planned formation; owner: E03.
- Touch point: gigbuddy/jello single-user login pattern — reused for INV-2; owner: E01.

## References

- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, sections Capabilities Matrix, Epic map
- research — _bmad-output/initiative-trains/research/data-sources-2026-12-20.md

## Notes

- Decision: 2026-12-20 — Split adopted verbatim from the PRD epic map: E01 On-board live ETAs, E02 Euston platform watch, E03 Outbound coach finder, built in that order.
- Decision: 2026-12-20 — E02 and E03 each wait on E01 for the app foundation (CAP-1) and the service finder (CAP-2).
- Open question: OQ-1 — Does Darwin emit a message when Euston releases a platform, and how many minutes before the boards? Owner: data spike (Sandy + Claude), before E02 starts.
- Open question: OQ-2 — Does the NWR allocation feed carry Avanti services, how far ahead, how accurately? Owner: data spike, before E03 starts.
- Open question: OQ-3 — Watch worker: chained Lambda runs or an on-demand container for the Kafka watch session? Owner: E02 architecture.
- Decision: 2026-12-20 — OQ-4 for E01: trains gets its own password, set by Sandy, using the gigbuddy login pattern; the apps share no secret today.
- Parked: one login across cormie.com apps (trains, gigbuddy, jello) — a later cross-app job, outside this initiative.
- Waits on RDM approval because: E01 needs RDM data; applied 2026-12-20, up to 3 working days. E01 foundation work does not wait.
