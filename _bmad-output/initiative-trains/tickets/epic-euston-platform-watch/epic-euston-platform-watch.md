---
type: epic
title: "Euston platform watch"
parent: initiative-trains
covers: [CAP-4]
okrs: [OKR-1]
invariants: [INV-1, INV-2, INV-3, INV-5, INV-6, INV-7]
sources:
  - _bmad-output/initiative-trains/initiative-trains.md
  - _bmad-output/initiative-trains/prd-trains/prd-trains.md
companions: []
after: [epic-onboard-live-etas]
refined: false
risk: high
---

# Euston platform watch

## Description

On the Euston concourse, Sandy picks the next Glasgow departure on a phone; an on-demand Darwin watch shows its platform as soon as it is known, before the public boards (UJ-2). Reuses the hosted app, login and service finder from E01.

## Outcome

Sandy knows the Euston platform for a chosen Glasgow departure at least 1 minute before the public board, in at least 60% of watches (OKR-1 Passable), and never sees a wrong platform.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Share of Euston watches where the app shows the platform ≥ 1 min before the public board | 0% | ≥ 60% | ≥ 80% | 100% | App logs when it first shows the platform and when Darwin lifts suppression; read after every 5 watches | – |

Counter-metric: wrong platforms shown = 0.

## Invariants

- **INV-1 — Free data only:** The Trains app shall use only free data sources.
- **INV-2 — Sandy only:** The Trains backend shall return data only to a request with a valid Sandy session, using the single-user login pattern from gigbuddy and jello.
- **INV-3 — Read-only:** The Trains app shall only read from external systems.
- **INV-5 — Avanti only:** The Trains app shall list and track only Avanti West Coast services.
- **INV-6 — No wrong platform:** IF Darwin holds no current platform for a watched service, THEN the Trains app shall show "platform not yet known".
- **INV-7 — Show data age:** The Trains app shall show the time of the last update beside every live ETA and platform.

## Done when

- Sandy starts a watch on a Euston → Glasgow departure from a phone and sees "platform not yet known" until Darwin holds a platform (CAP-4, INV-6).
- The app logs first-shown and suppression-lifted times for each watch, and OKR-1 reads ≥ 60% after the first 5 watches.
- No watch shows a platform that later turns out wrong (counter-metric = 0).

## Boundaries

- Non-goal: platform watch at stations other than Euston, or for non-Glasgow departures.
- Non-goal: a phone buzz is wanted if possible, not required; on-screen is enough.
- Touch point: Darwin Push Port (Kafka) — platform including suppressed; owner: epic-euston-platform-watch.
- Touch point: service finder (CAP-2) — consumed; owner: epic-onboard-live-etas.

## References

- parent — _bmad-output/initiative-trains/initiative-trains.md, sections Capabilities, OKRs
- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, sections Journeys (UJ-2), Epic map (E02), Deferred decisions and risks

## Notes

- Decision: 2026-12-20 — Waits on epic-onboard-live-etas for the hosted app, login and RDM service finder.
- Open question: OQ-1 — Does Darwin emit a message when Euston releases a platform, and how many minutes before the boards? Owner: data spike (Sandy + Claude), before this epic starts.
- Open question: OQ-3 — Watch worker: chained Lambda runs or an on-demand container for the Kafka watch session? Owner: E02 architecture.
