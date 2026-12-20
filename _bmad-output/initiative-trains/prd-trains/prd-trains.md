---
title: "Trains — PRD"
template: prd
label: "Initiative PRD"
version: 1.5.0
status: final
created: "2026-12-20"
updated: "2026-12-20"
view: offer
mode: freeform
sources:
  - ../research/data-sources-2026-12-20.md
  - conversation with Sandy, 2026-12-20
---

# Trains — PRD

## Table of Contents

- [Problem and users](#problem-and-users): who, why, what it costs today
- [OKRs](#okrs): how success is graded
- [Scope and non-goals](#scope-and-non-goals): in, later, never
- [Invariants](#invariants): rules every epic keeps
- [Shared nouns and seams](#shared-nouns-and-seams): service, station, platform, data feeds
- [Journeys](#journeys): plan, platform watch, on board
- [Capabilities Matrix](#capabilities-matrix): capabilities to epics
- [Epic map](#epic-map): E01–E03
- [Deferred decisions and risks](#deferred-decisions-and-risks): open questions, data risks
- [Assumptions](#assumptions): approved by blanket yes

## Problem and users
**Reader and inputs.** This PRD is for Sandy and the agents that build the app. It builds on the data-source research in [data-sources-2026-12-20.md](../research/data-sources-2026-12-20.md).

**Problem.** Sandy often travels for work on Avanti West Coast, mostly Glasgow ↔ London Euston, and also to Liverpool and other UK cities. Three moments go badly today:

1. **Booking.** When Sandy picks an outbound train in Clarity Travel (the corporate booking tool), nothing shows which trains have three unreserved coaches. An 11-car Pendolino has C, G and U unreserved; a 9-car one has only C.
2. **Euston, going home.** Euston hides platform numbers until shortly before departure. When the platform appears, everyone rushes to it and good seats are soon taken. Realtime Trains users see the platform a few minutes earlier.
3. **On board.** It is hard to find live arrival times for the remaining stations on the train Sandy is on.

**Users.** Sandy is the only user. Planning happens on a laptop, the platform watch on a phone, and the on-board check on either.


## OKRs
**Objective: Sandy gets to the unreserved coaches first: on the way down by picking the right train, and at Euston by knowing the platform early.**

Sandy agreed that a 1-minute head start at Euston is a win. Seat outcome is not a key result: factors outside the app decide it. Measuring coach-count accuracy is deferred to later.

| ID | Measure | Today | Passable | Good | Excellent | How measured, when read | Epics |
|---|---|---|---|---|---|---|---|
| OKR-1 — **Platform head start** | Share of Euston watches where the app shows the platform ≥ 1 min before the public board | 0% | ≥ 60% | ≥ 80% | 100% | App logs when it first shows the platform and when Darwin lifts suppression; read after every 5 watches | E02 |
| OKR-2 — **Coach-count coverage** | Share of listed Avanti departures (planning date ≥ 2 days ahead) that show a coach count | 0% | ≥ 50% | ≥ 80% | ≥ 95% | App logs per search; read monthly | E03 |

**Counter-metric.**
- **Wrong platform** keeps OKR-1 honest: the app shows no platform that later turns out to be wrong. Target: 0.

## Scope and non-goals
- **In now:** live ETAs for the train Sandy is on; early Euston platform for a chosen Glasgow departure; outbound coach-count list (only if the data exists).
- **Later:** a log of the coach counts Sandy saw on trains Sandy joined, including whether the app's coach count was right. This would come in if the feed has no Avanti formation data, or to measure how accurate the feed is.
- **Later:** more features. Sandy "could easily imagine more", but these three are enough for now.
- **Never (for these features):** paid data sources, including Realtime Trains; writing to or acting in any external system (Clarity, Avanti, National Rail).
- **Later:** operators other than Avanti West Coast.
- **Note:** "Avanti only" still covers Avanti routes to Liverpool and other cities. The platform watch is for Euston → Glasgow departures.

## Invariants
- **INV-1 — Free data only:** The Trains app shall use only free data sources.
- **INV-2 — Sandy only:** The Trains backend shall return data only to a request with a valid Sandy session, using the single-user login pattern from gigbuddy and jello.
- **INV-3 — Read-only:** The Trains app shall only read from external systems.
- **INV-4 — Never act for Sandy:** The Trains app shall not book, reserve or send anything on Sandy's behalf.
- **INV-5 — Avanti only:** The Trains app shall list and track only Avanti West Coast services.
- **INV-6 — No wrong platform:** IF Darwin holds no current platform for a watched service, THEN the Trains app shall show "platform not yet known".
- **INV-7 — Show data age:** The Trains app shall show the time of the last update beside every live ETA and platform.

## Shared nouns and seams
| Noun | What it is | Major states | Record held by |
|---|---|---|---|
| Service | One scheduled train on one date (e.g. 18:30 Euston → Glasgow, 23 Jan) | planned, activated, departed, arrived, cancelled | Darwin / RDM (read-only) |
| Calling point | A station a service stops at, with scheduled and estimated times | due, arrived, departed, cancelled | Darwin / RDM |
| Platform | The platform for a service at a calling point | unknown, planned, suppressed (known but hidden), released | Darwin |
| Formation | The coach count of a service (11 / 9 / other) and the unreserved coaches | unknown, planned, confirmed | NWR allocation feed (unverified for Avanti) |
| Watch | Sandy following one service: platform watch at Euston, or tracking ETAs on board | active, resolved, expired | This app |

**Seams.**

```mermaid
flowchart LR
  RDM_LDB[RDM Live Departure Board / Service Details - REST] -->|departures, ETAs| App[Trains backend]
  Darwin[Darwin Push Port - Kafka] -->|platform incl. suppressed| App
  Gemini[NWR Train Allocation - Kafka] -->|planned formation| App
  App --> UI[Trains web app - laptop and phone]
```

## Journeys
- **UJ-1 — Pick an outbound train.** Sandy is creating a trip in Clarity, a few days ahead. Sandy opens Trains on a laptop, enters the date and optionally morning, afternoon or evening, and sees the Avanti departures with which ones have three unreserved coaches. Sandy books one of those in Clarity. (E03)
- **UJ-2 — Beat the platform rush.** Sandy stands on the Euston concourse, opens Trains on a phone and picks the next Glasgow departure. The app watches that service and shows the platform as soon as it is known, before the boards. The phone buzzes if possible. Sandy walks to the platform. (E02)
- **UJ-3 — Where are we?** Sandy is on board and tells Trains "I'm on the 18:30 Euston–Glasgow". From time to time, on phone or laptop, Sandy opens the app and sees updated ETAs for each remaining station. (E01)

## Capabilities Matrix
| ID | Capability | Owning Epics | OKRs Moved |
|---|---|---|---|
| CAP-1 | **App foundation:** hosting at a cormie.com subdomain and the single-user login | E01 | – |
| CAP-2 | **Find a service:** list Avanti services by station, date and time of day, from RDM | E01 (built), E02 and E03 (reused) | OKR-1, OKR-2 |
| CAP-3 | **Live ETAs:** estimated times for each remaining calling point of one service | E01 | – |
| CAP-4 | **Platform watch:** on-demand Darwin watch that reports a suppressed Euston platform | E02 | OKR-1 |
| CAP-5 | **Coach count:** the planned formation and unreserved coaches of a service | E03 | OKR-2 |

## Epic map
Agreed by Sandy on 2026-12-20. Order: E01 first, because it is the simpler problem and does not wait for the data spike. E02 second, E03 last. Sandy keeps E01 in this release. The least certain epic is E03, because Avanti coverage in the allocation feed is unverified.

### E01: On-board live ETAs
Pick the service you're on; see live ETAs for the remaining calling points. Also lays down the app's foundations (hosting, single-user access, data access to RDM).
Saved for this epic:

### E02: Euston platform watch
Pick a Glasgow departure at Euston; an on-demand watch reports the platform before the public boards.
Saved for this epic:
- On-screen is fine; a buzz would help if possible.

### E03: Outbound coach finder
Enter a date and optional part of day; see Avanti departures with their coach count and unreserved coaches. Conditional on the spike.
Saved for this epic:
- Sandy books a few days ahead; wants a list, not typed-in times.

## Deferred decisions and risks
| ID | Decision or question | Settled by | Needed by |
|---|---|---|---|
| OQ-1 | **Platform release message:** does Darwin emit a message when Euston releases a platform, and how many minutes before the boards? | Data spike (Sandy + Claude) | Before E02 starts |
| OQ-2 | **Avanti formations:** does the NWR allocation feed carry Avanti services, how far ahead, how accurate? | Data spike | Before E03 starts |
| OQ-4 | **One login across cormie.com apps:** unify sign-in for trains, gigbuddy and jello, or at least use the same password for all three | Sandy | Later; at minimum, when setting up the trains login |
| OQ-3 | **Watch worker:** chained Lambda runs or an on-demand container for the Kafka watch session? | E02 architecture | E02 |

**Risks.** RDM approval is pending (applied 2026-12-20, up to 3 working days). Mitigation: plan and build E01 foundations first, since they do not depend on the Kafka feeds.

## Assumptions
Sandy approved these with a blanket "everything looks good" on 2026-12-20:
- Sandy is the only user, now and later (Problem and users).
- The OKR-1 and OKR-2 bands were proposed by John.
- INV-6 and INV-7 wording was proposed by John.
