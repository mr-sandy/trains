# UK rail data sources — technical research (2026-12-20)

## Features in scope
1. Outbound planning: which Avanti trains are 11-car Pendolinos (unreserved C, G, U) vs 9-car (unreserved C only).
2. Early platform for the next Glasgow departure at London Euston, before the public boards show it.
3. Live ETAs for each remaining calling point of the service I'm on.

## Sources

| Source | Access | Cost | Protocol | F1 formation | F2 early platform | F3 ETAs |
|---|---|---|---|---|---|---|
| Realtime Trains next-gen API (`data.rtt.io`, sign up at api-portal.rtt.io) | RTT login, bearer token (server-side only) | Free tier: non-commercial, simple mode, about 10/min, 100/h, 1000/day. Hobbyist £4/month: detailed mode + passenger allocations | REST/JSON | `allocationData` / `numberOfVehicles` (Hobbyist). Avanti coverage **unverified** | `platform.planned/actual`. Shown pre-release? **Unverified** | `realtimeForecast` per location ✅ |
| RDM Live Departure Board + Service Details (raildata.org.uk) | Individual registration, up to 3 working days, MFA | Free, no usage limit | REST/JSON, `x-apikey` header | Only where the operator supplies it; no evidence Avanti does | ❌ suppressed platforms hidden | ✅ |
| Darwin Push Port (RDM) | RDM, SASL creds | Free | Kafka (national firehose) | Few operators; Avanti not evidenced | ✅ suppressed platform present with suppression flag | ✅ |
| NWR Passenger Train Allocation & Consist (Gemini, RDM) | RDM | Free | Kafka, XML | Planned allocation; Avanti **unverified** | – | – |
| Network Rail TD | STOMP / Kafka | Free | Streaming | – | Berth mapping, little gain | – |

Legacy `api.rtt.io` is closed and `secure.realtimetrains.co.uk` free access ends on 31 Dec 2026. Old OpenLDBWS SOAP and NRDP STOMP are closed to new users.

## Avanti facts
- Unreserved coaches: 11-car Pendolino C, G, U; 9-car C only (avantiwestcoast.co.uk/about-our-trains/pendolino, updated June 2026).
- Glasgow services are Pendolino (Class 390). Liverpool may be a 7-car Class 807 Evero. The app must handle classes other than 390.
- Allocations are *planned* and can change on the day. Treat them as provisional until the train is activated (around 02:30 on the day).

## Decision (2026-12-20): free sources only
Sandy ruled out Realtime Trains, even the paid tier. Use only free Rail Data Marketplace (RDM) / Network Rail open data.

| Feature | Source | Delivery | Confidence |
|---|---|---|---|
| F3 ETAs | RDM Live Departure Board / Service Details | REST, polled on demand from Lambda | High |
| F2 early platform | Darwin Push Port (Kafka), platform kept even when suppressed | Streaming consumer, filtered to EUS departures towards GLC | High that the data exists; lead time over the boards unknown |
| F1 formation | NWR Passenger Train Allocation & Consist (Gemini, Kafka). Darwin formations are a secondary check | Streaming consumer, filtered to VT (Avanti) | **Low.** Avanti coverage unverified, planned data only |

Architecture consequence: a persistent Kafka consumer is needed. Options to evaluate:
- Lambda event source mapping for self-managed Kafka (SASL_SSL), with event filtering. Unverified against RDM's brokers and costs.
- A small always-on container or instance (Fargate / t4g.nano) writing filtered state to DynamoDB.

## Open questions → spike
1. Do RDM Darwin Push Port messages carry the Euston platform before the public release, and with what lead time?
2. Do Avanti (VT) services appear in the Gemini allocation feed? How far ahead, and how accurate?
3. Can Lambda consume the RDM Kafka feeds directly? What volume and cost?
4. Exact Darwin platform-suppression attribute names.

## Refinement (2026-12-20): F2 is an on-demand "watch session", not an always-on consumer
Usage: Sandy stands on the Euston concourse, picks a specific Glasgow departure and waits for its platform. The platform is only released a few minutes before the boards show it, so there's no need to collect data all day.
- The user starts a watch for one service, roughly 20–40 minutes before departure.
- A backend worker connects to the Darwin Kafka feed, filters to that service's Euston location and pushes the platform to the app (via polling of DynamoDB state, or SSE/WebSocket). It disconnects once the platform is known or the train departs.
- Worker options: chained Lambda runs (15-minute limit) or an on-demand Fargate task. Both are pay-per-use. The browser can't connect to Kafka, and the credentials must stay server-side.
- Gap to check in the spike: if a planned platform exists from activation and is merely un-suppressed at release, does Darwin emit a message at release? If not, the late-joining watcher needs the current value from elsewhere (staff LDB, if RDM offers it).
F1 (allocations published days ahead) still can't be served on demand. Options: an always-on listener, or defer it from v1.
