---
id: 1
type: story
title: "Sandy signs in to Trains at trains.cormie.com"
parent: epic-onboard-live-etas
covers: [E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05]
invariants: [INV-2]
context: []
after: []
refined: true
hitl: true
risk: medium
---

# Sandy signs in to Trains at trains.cormie.com

## Description

The app is deployed at trains.cormie.com, Sandy signs in on phone and laptop, and the API refuses any request without a Sandy session. Sandy sets up DNS, AWS and the password.

## Requirements

- **E01-REQ-01 — Hosted:** The Trains app shall serve its web app over HTTPS at trains.cormie.com.
- **E01-REQ-01 — Hosted API:** The Trains app shall serve its API over HTTPS at trains.cormie.com.
- **E01-REQ-02 — Sign in:** WHEN Sandy submits the correct password, the Trains app shall start a Sandy session.
- **E01-REQ-03 — Wrong password:** IF Sandy submits a wrong password, THEN the Trains app shall refuse sign-in.
- **E01-REQ-03 — No session on failure:** IF Sandy submits a wrong password, THEN the Trains app shall start no session.
- **E01-REQ-04 — No session, no data:** IF an API request has no valid Sandy session, THEN the backend shall return an unauthorised status with no data.
- **E01-REQ-05 — Phone and laptop:** The sign-in screen and signed-in home screen shall show at phone and laptop widths without horizontal scrolling.

## Invariants & Boundaries

- Binding invariants: `INV-2` (Sandy only)
- Must not change: gigbuddy or jello; this story copies their login pattern, it does not share code or secrets with them.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | Open https://trains.cormie.com | App loads over HTTPS | Sandy, after deploy |
| E01-REQ-02 | Correct password | Signed-in home screen | Automated test |
| E01-REQ-03 | Wrong password | Error shown; no session cookie set | Automated test |
| E01-REQ-04 | API call with no or expired session | 401, empty body | Automated test |
| E01-REQ-05 | Sign-in and home at 375px and 1280px widths | No horizontal scroll | Automated test |

Verify: On trains.cormie.com Sandy signs in on phone and laptop; a wrong password and a session-less API call both get no data.

## References

- parent — _bmad-output/initiative-trains/tickets/epic-onboard-live-etas/epic-onboard-live-etas.md, section Requirements
- prd — _bmad-output/initiative-trains/prd-trains/prd-trains.md, section Invariants

## Notes

- Sandy's steps: point trains.cormie.com DNS at the deployment, run the first AWS deploy, set the password.
- Decision: 2026-12-20 — Stack and login follow gigbuddy (/Users/sandy/dev/gigbuddy: `api`, `web`, `infra`, `api/src/auth`). Sandy may choose the same password as the other apps; nothing is shared between them.
