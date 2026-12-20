# Bootstrap runbook — first deploy of Trains

One-time. Sandy runs this from the laptop once; after it, every push to `main`
deploys through GitHub Actions (`.github/workflows/deploy.yml`) using the OIDC
role `trains-deploy-role`. Trains shares nothing with gigbuddy or jello: its own
stacks (`Trains*`), its own SSM parameters (`/trains/*`), its own deploy role.

## 0. Prerequisites

- An AWS CLI v2 profile with admin rights on the account that holds the
  `cormie.com` Route 53 hosted zone (this runbook does not create or change the zone).
- The account already has the GitHub OIDC provider
  `token.actions.githubusercontent.com` (gigbuddy created it). `TrainsCi` looks it
  up by ARN; it does not create one.
- Node 22 and pnpm 11. Run `pnpm install` at the repo root.

```
export AWS_PROFILE=<your-admin-profile>
export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
export CDK_DEFAULT_REGION=eu-west-2
```

## 1. Local CDK context (gitignored)

Create `infra/cdk.context.json`:

```json
{
  "hostedZoneId": "<the cormie.com hosted zone id, e.g. Z0123456789ABCDEFGHIJ>",
  "githubOwner": "<GitHub user or org that will own the trains repo>"
}
```

Find the zone id with
`aws route53 list-hosted-zones-by-name --dns-name cormie.com --query 'HostedZones[0].Id' --output text`
(drop the `/hostedzone/` prefix). `trains.cormie.com` and `cormie.com` are literals in
`infra/lib/trains-app.ts`.

## 2. CDK bootstrap both regions

The CloudFront certificate lives in `us-east-1`; everything else in `eu-west-2`.
Re-running bootstrap on an already-bootstrapped account/region is harmless.

```
pnpm -F infra exec cdk bootstrap aws://$CDK_DEFAULT_ACCOUNT/eu-west-2
pnpm -F infra exec cdk bootstrap aws://$CDK_DEFAULT_ACCOUNT/us-east-1
```

## 3. Create the two SSM SecureStrings

CDK never sees these values. Create them before the first deploy.

```
# JWT signing key — 32 random bytes, base64
aws ssm put-parameter \
  --name /trains/jwt-key \
  --type SecureString \
  --value "$(openssl rand -base64 32)" \
  --region eu-west-2

# Choose a long random password (store it in your password manager), then hash
# it with argon2id using hash-wasm, which the api package already depends on.
# The password is read silently and never lands in shell history.
read -rs TRAINS_PW && export TRAINS_PW
TRAINS_HASH=$(pnpm -s -F api exec node --input-type=module -e "
import { argon2id } from 'hash-wasm';
import { randomBytes } from 'node:crypto';
console.log(await argon2id({
  password: process.env.TRAINS_PW, salt: randomBytes(16),
  parallelism: 4, iterations: 3, memorySize: 65536, hashLength: 32, outputType: 'encoded',
}));")
unset TRAINS_PW

aws ssm put-parameter \
  --name /trains/password-hash \
  --type SecureString \
  --value "$TRAINS_HASH" \
  --region eu-west-2
unset TRAINS_HASH
```

To rotate either value later: `put-parameter --overwrite`, then force a Lambda cold
start (redeploy `TrainsApi`, or change any env var) — the Lambda caches both values.
A new JWT key signs Sandy out everywhere.

## 4. First deploy from the laptop

This creates `trains-deploy-role`, which CI needs, so it has to run locally once.
Review the IAM changes when prompted.

```
pnpm -F infra exec cdk deploy --all
```

Then upload the SPA once so the site serves something before CI first runs:

```
pnpm build:web
BUCKET=$(aws cloudformation describe-stacks --stack-name TrainsWeb --region eu-west-2 \
  --query "Stacks[0].Outputs[?OutputKey=='SpaBucketName'].OutputValue" --output text)
DIST_ID=$(aws cloudformation describe-stacks --stack-name TrainsWeb --region eu-west-2 \
  --query "Stacks[0].Outputs[?OutputKey=='DistributionId'].OutputValue" --output text)
aws s3 sync web/dist/ s3://$BUCKET/ --delete
aws cloudfront create-invalidation --distribution-id $DIST_ID --paths '/*'
```

## 5. Create the GitHub repo (do not push yet)

Pushing to `main` triggers `deploy.yml`, which fails until the repo variables in
step 6 exist. Create the repo without pushing:

```
gh repo create <githubOwner>/trains --private
git remote add origin git@github.com:<githubOwner>/trains.git
```

The OIDC trust is `repo:<githubOwner>/trains:ref:refs/heads/main` (older repos) or `repo:<githubOwner>@<id>/trains@<id>:ref:refs/heads/main` (newer repos), so the repo name
must be exactly `trains`.

## 6. Repository variables, then push

In the repo: Settings → Secrets and variables → Actions → **Variables** (not
secrets). Names are case-sensitive.

| Variable | Value |
|---|---|
| `CDK_DEFAULT_ACCOUNT` | `$CDK_DEFAULT_ACCOUNT` |
| `AWS_DEPLOY_ROLE_ARN` | output of the command below |
| `CDK_HOSTED_ZONE_ID` | `hostedZoneId` from step 1 |
| `CDK_GITHUB_OWNER` | `githubOwner` from step 1 |

```
aws cloudformation describe-stacks --stack-name TrainsCi --region eu-west-2 \
  --query "Stacks[0].Outputs[?OutputKey=='DeployRoleArn'].OutputValue" --output text
```

Or with `gh variable set <NAME> --repo <githubOwner>/trains --body <value>`.

With all four variables set, push:

```
git push -u origin main
```

The push runs the `deploy` workflow (Actions → deploy); check it goes green.

## 7. Check https://trains.cormie.com

```
curl -i https://trains.cormie.com/api/v1/health
# expect: 200, {"status":"ok"}

curl -i https://trains.cormie.com/api/v1/me
# expect: 401, empty body, no Set-Cookie

curl -i -X POST https://trains.cormie.com/api/v1/auth/login \
  -H 'content-type: application/json' -d '{"password":"obviously-wrong"}'
# expect: 401, no Set-Cookie

curl -sI http://trains.cormie.com/
# expect: 301 to https://
```

Then open https://trains.cormie.com on the phone and the laptop: the sign-in screen
loads over HTTPS, a wrong password shows "Wrong password.", the right one shows
"Signed in", and reloading stays signed in.

If something fails, read the log group `/aws/lambda/trains-api` and check the
parameters exist (names only — never print values):
`aws ssm get-parameters --names /trains/jwt-key /trains/password-hash --region eu-west-2 --query 'Parameters[].Name'`.
