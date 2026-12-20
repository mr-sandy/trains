---
title: 'Sandy signs in to Trains at trains.cormie.com'
type: feature
ticket: '1'
created: '2026-12-20'
status: built
baseline_revision: '175b9bfd8f067592c32ab2bfe3746bda71ef2acb'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, INV-2

**Problem:** The repo has no code. Trains needs a hosted home at trains.cormie.com and a single-user login before any RDM data can be served.

**Approach:** Scaffold a pnpm monorepo copying gigbuddy's stack — Hono API on Lambda, React/Vite/Tailwind SPA on S3, one CloudFront distribution routing `/api/*` to the Lambda, CDK infra — and port gigbuddy's argon2 password + signed-cookie session pattern with trains-own SSM secrets.

## Boundaries & Constraints

**Always:** INV-2 (Sandy only) — every `/api/v1/*` route except `auth/login` and `health` sits behind the session middleware. Secrets live only in SSM under `/trains/*`; the password hash and JWT key are never in the repo. Session cookie is HttpOnly, Secure, SameSite=Strict.

**Never:** Change, import from, or share secrets with gigbuddy or jello (copy code, don't link it). No RDM calls, service finder or ETAs (stories 1.2, 1.3). No DynamoDB, PWA/service worker, react-query, observability or budget stacks — nothing this story needs.

**Decisions (2026-12-20):** Deploy runs from GitHub Actions on push to `main` through an OIDC deploy role, as gigbuddy; Sandy runs only the first deploy from the laptop. No WAF: argon2 verify time and Lambda reserved concurrency are the brute-force limit. Web stays React (not Vue), matching gigbuddy and jello.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-02 | Correct password | POST `/api/v1/auth/login` `{password}` matching stored hash | 200; `trains_session` cookie set; SPA shows signed-in home | No error expected |
| E01-REQ-03 | Wrong password | POST login with a wrong password | 401; no `Set-Cookie`; SPA shows "Wrong password." | Uniform timing via dummy-hash verify |
| E01-REQ-03 | Malformed body | non-JSON or missing `password` | 400; no `Set-Cookie` | Still runs one verify |
| E01-REQ-04 | No session | GET `/api/v1/me` with no cookie | 401, empty body | — |
| E01-REQ-04 | Bad/expired session | cookie garbage, wrong key, or past `exp` | 401, empty body | — |
| E01-REQ-05 | Widths | sign-in and home at 375px and 1280px | `scrollWidth <= clientWidth` | — |

</frozen-after-approval>

## Code Map

Greenfield repo; the reference is gigbuddy (`/Users/sandy/dev/gigbuddy`, read-only):

- `api/src/auth/password.ts`, `api/src/auth/jwt.ts`, `api/src/secrets/ssm.ts` -- copy near-verbatim; rename params to `/trains/*`. Fresh `DUMMY_HASH` not needed (it's a throwaway constant) but may be regenerated.
- `api/src/middleware/auth.ts` -- copy; cookie `trains_session`; return `c.body(null, 401)` instead of the error envelope (story says empty body).
- `api/src/middleware/logger.ts` -- copy with `trains_session` redaction.
- `api/src/routes/auth.ts`, `health.ts`, `me.ts` -- copy; inline the login body check instead of `@gigbuddy/shared` zod schema (no shared package here).
- `api/src/app.ts`, `handler.ts`, `dev.ts` -- copy, trimmed to health/auth/me.
- `infra/bin/gigbuddy.ts`, `infra/lib/stacks/{api,web-cert,web}-stack.ts` -- copy as Trains* stacks; drop DataStack, ObservabilityStack, CiStack, table props.
- `web/src/routes/login.tsx`, `web/src/auth/auth-api.ts` -- pattern for sign-in form and `/me` probe.
- Root `package.json`, `pnpm-workspace.yaml`, `biome.json`, `tsconfig.base.json`, `.nvmrc` -- copy, trimmed to `api`, `web`, `infra`, `e2e`.
- `infra/runbooks/bootstrap.md` -- shape for trains' runbook (CDK bootstrap both regions, context file, SSM params).
- Trains `.gitignore` already covers node_modules, dist, cdk.out, `infra/cdk.context.json`.

## Tasks & Acceptance

**Execution:**
- [x] Root: `package.json`, `pnpm-workspace.yaml`, `biome.json`, `tsconfig.base.json`, `.nvmrc` -- workspace scripts `dev`, `build`, `build:web`, `lint`, `typecheck`, `test`, `test:e2e` -- gigbuddy parity.
- [x] `api/` -- package, tsconfig, `src/{app,handler,dev}.ts`, `auth/`, `secrets/ssm.ts`, `middleware/{auth,logger}.ts`, `routes/{auth,health,me}.ts` -- the login + session gate.
- [x] `api/src/**/*.test.ts` -- vitest for password, jwt, ssm, auth middleware, login route, me route, covering every I/O matrix API row.
- [x] `web/` -- Vite + React 19 + Tailwind 4; `src/main.tsx`, `src/app.tsx` (probes `/me`, shows `Login` or `Home`), `src/auth/auth-api.ts`, `src/routes/{login,home}.tsx`; Vite proxy `/api/v1` → `localhost:3100` -- sign-in and signed-in home screens.
- [x] `web/src/**/*.test.tsx` -- vitest + testing-library: right password shows home; wrong shows error and stays on login.
- [x] `e2e/` -- Playwright against `vite preview`, API mocked with `page.route`; asserts no horizontal scroll on both screens at 375 and 1280 -- E01-REQ-05 needs a real layout engine.
- [x] `infra/` -- CDK app `TrainsApi`, `TrainsWebCert` (us-east-1, certificate only, no WAF), `TrainsWeb` (no `webAclId`), `TrainsCi`; subdomain `trains.cormie.com`; context `hostedZoneId`, `githubOwner`; Lambda env `JWT_KEY_PARAM=/trains/jwt-key`, `PASSWORD_HASH_PARAM=/trains/password-hash`; plus synth-assertion tests for the stacks.
- [x] `infra/lib/stacks/ci-stack.ts` -- copy gigbuddy's: role `trains-deploy-role`, trust `repo:<owner>/trains:ref:refs/heads/main`, existing GitHub OIDC provider looked up by `arn:aws:iam::${account}:oidc-provider/token.actions.githubusercontent.com`, every `Gigbuddy*`/`gigbuddy*` resource pattern renamed to `Trains*`/`trains*`.
- [x] `.github/workflows/deploy.yml` -- copy gigbuddy's: lint, typecheck, test, cdk diff/deploy with `-c hostedZoneId -c githubOwner`, build web, s3 sync, invalidation, smoke `https://trains.cormie.com/api/v1/health` and index.
- [x] `infra/runbooks/bootstrap.md` -- Sandy's steps: AWS profile, cdk.context.json, bootstrap both regions, create the two SSM SecureStrings (argon2id hash command), first `cdk deploy --all` from the laptop (creates the deploy role), create the GitHub repo and push, set repo variables `CDK_DEFAULT_ACCOUNT`, `AWS_DEPLOY_ROLE_ARN`, `CDK_HOSTED_ZONE_ID`, `CDK_GITHUB_OWNER`, check https://trains.cormie.com.

**Acceptance Criteria:**
- E01-REQ-01: WHEN the stacks are synthesised, the web distribution shall serve `trains.cormie.com` with a DNS-validated certificate, redirect HTTP to HTTPS, and route `/api/*` to the Lambda.
- E01-REQ-01: WHEN Sandy opens https://trains.cormie.com after the first deploy, the sign-in screen shall load over HTTPS (Sandy checks).
- INV-2: The API shall expose no route other than `health` and `auth/login` without the session middleware.

## Implementation Notes

- 2026-12-20: implemented. Stack composition lives in `infra/lib/trains-app.ts` (`buildTrainsApp`) so `bin/trains.test.ts` synthesises the real four-stack app rather than a copy of it.
- `app.tsx`: a failed `/me` probe (network, 5xx) falls back to the sign-in screen instead of staying blank; sign-in then shows "Service unavailable." if the API is down.
- API error bodies are a flat `{ error }` (no shared envelope); 401s from the session gate are empty.
- `api/src/app.test.ts` enumerates `app.routes` and asserts every non-public `/api/v1/*` route returns 401 without a cookie (INV-2 guard for future stories).
- Lambda reserved concurrency set to 10 (gigbuddy uses 50): with no WAF it is the brute-force ceiling and Sandy is the only user.
- `@playwright/test` pinned to 1.60.0 to match the locally installed browsers; `biome.json` migrated to Biome 2.6.
- Risk carried over from gigbuddy: `addFunctionUrl({ authType: NONE })` adds a public invoke permission, so the `FurlInvokeFromCloudFront` permission does not actually lock the Function URL to CloudFront; the URL is directly reachable. INV-2 still holds because the app gates every route.

## Plan Change Log

## Review Triage Log

**Pass 1 (quick lens):** 1 medium, 3 low, 1 false, 0 maybe-false.

| # | Finding | Verdict | Route | Evidence / action |
|---|---------|---------|-------|-------------------|
| 1 | `web-stack.ts` `errorResponses` rewrite API 403/404 to 200 `index.html`, so the SPA can read a failed `/me` or login as success | medium | patch | CloudFront custom error responses are distribution-wide, so they cover `/api/*`; Hono 404s and Function URL 403s become 200 HTML, and `fetchMe` trusts status 200. The SPA has no client routes, so the fallback isn't needed: delete it and assert none in the test. A ticket note for 1.2 says to scope any deep-link fallback to the S3 behaviour. |
| 2 | INV-2 gate and its inventory test cover only `/api/v1/*`, while CloudFront forwards all of `/api/*` | low | patch | `app.ts` mounts `authMiddleware` on `/api/v1/*`, and the test filters on that prefix and skips `ALL`. A future route on another prefix would be ungated and untested. Direct fix: gate `*` and widen the test. |
| 3 | `FurlInvokeFromCloudFront` comment and test name claim direct Function URL hits return 403 | low | patch | The synthesised `TrainsApi` template has `lambda:InvokeFunctionUrl` and `lambda:InvokeFunction` permissions with `Principal: "*"`, so the URL is publicly invocable. Correct the comment and test name. A real lock is deferred. |
| 4 | `auth-api.ts` doc comment says `'unknown'`, but `app.tsx` maps it to `unauthenticated` | false | reject | The comment describes `fetchMe`'s return value correctly; mapping it is `app.tsx`'s job, and `app.tsx` documents the fallback. |
| 5 | Runbook §5 pushes to `main` before §6 sets the repo variables, so the first CI deploy fails | low | patch | `deploy.yml` triggers on push to `main` and needs `vars.AWS_DEPLOY_ROLE_ARN`. Reorder so the variables are set before the push. |

## Design Notes

- No router: the SPA has two screens, so `app.tsx` switches on auth state (`unknown` → blank, `unauthenticated` → Login, `authenticated` → Home). React Router arrives when story 1.2 adds a second signed-in screen.
- Home shows "Signed in" and the app name only; 1.2 fills it.
- Session length 365 days, as gigbuddy — Sandy signs in once per device.
- Copy, don't consolidate with gigbuddy: the story forbids sharing code.

## Verification

**Commands:**
- `pnpm install && pnpm lint && pnpm typecheck` -- expected: clean
- `pnpm test` -- expected: api, web, infra suites green
- `pnpm test:e2e` -- expected: width checks green at 375 and 1280
- `pnpm -F infra exec cdk synth -c hostedZoneId=Z000TEST -c githubOwner=test` with `CDK_DEFAULT_ACCOUNT=123456789012` -- expected: synthesises four stacks

**Manual checks (if no CLI):**
- After Sandy's first deploy: sign in on phone and laptop; wrong password refused; `curl -i https://trains.cormie.com/api/v1/me` returns 401 with empty body.
