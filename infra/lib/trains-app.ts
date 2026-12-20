import type { App } from 'aws-cdk-lib';
import { ApiStack } from './stacks/api-stack.js';
import { CiStack } from './stacks/ci-stack.js';
import { WebCertStack } from './stacks/web-cert-stack.js';
import { WebStack } from './stacks/web-stack.js';

// Subdomain + apex zone are public DNS facts and live as literals in the repo.
export const SUBDOMAIN = 'trains.cormie.com';
export const HOSTED_ZONE_NAME = 'cormie.com';
const REGION = 'eu-west-2';
const US_EAST_1 = 'us-east-1';

/**
 * Composes the four Trains stacks. Per-environment context (hostedZoneId,
 * githubOwner) comes from the gitignored infra/cdk.context.json or `-c`
 * flags — see infra/runbooks/bootstrap.md.
 */
export function buildTrainsApp(app: App, account: string) {
  const hostedZoneId = app.node.tryGetContext('hostedZoneId') as string | undefined;
  const githubOwner = app.node.tryGetContext('githubOwner') as string | undefined;

  const missing: string[] = [];
  if (!hostedZoneId) missing.push('hostedZoneId');
  if (!githubOwner) missing.push('githubOwner');
  if (!hostedZoneId || !githubOwner) {
    throw new Error(
      `Missing CDK context value(s): ${missing.join(', ')}. ` +
        'Set them in infra/cdk.context.json (see infra/runbooks/bootstrap.md) ' +
        'or pass them on the command line as `-c <key>=<value>`.',
    );
  }

  const env = { account, region: REGION };

  const api = new ApiStack(app, 'TrainsApi', { env });

  const cert = new WebCertStack(app, 'TrainsWebCert', {
    env: { account, region: US_EAST_1 },
    crossRegionReferences: true,
    subdomain: SUBDOMAIN,
    hostedZoneId,
    hostedZoneName: HOSTED_ZONE_NAME,
  });

  const web = new WebStack(app, 'TrainsWeb', {
    env,
    crossRegionReferences: true,
    subdomain: SUBDOMAIN,
    hostedZoneId,
    hostedZoneName: HOSTED_ZONE_NAME,
    certificateArn: cert.certificateArn,
    lambdaFunctionArn: api.functionArn,
    lambdaFunctionUrlDomain: api.functionUrlDomain,
  });

  const ci = new CiStack(app, 'TrainsCi', { env, githubOwner });

  return { api, cert, web, ci };
}
