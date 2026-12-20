import { App } from 'aws-cdk-lib';
import { describe, expect, it } from 'vitest';
import { buildTrainsApp } from '../lib/trains-app.js';

describe('Trains CDK app', () => {
  it('synthesises the four Trains stacks with stubbed context values', () => {
    const app = new App({
      context: { hostedZoneId: 'Z0000000000000000000', githubOwner: 'test-owner' },
    });
    buildTrainsApp(app, '111111111111');
    const assembly = app.synth();
    expect(assembly.stacks.map((s) => s.stackName).sort()).toEqual([
      'TrainsApi',
      'TrainsCi',
      'TrainsWeb',
      'TrainsWebCert',
    ]);
    expect(assembly.getStackByName('TrainsWebCert').environment.region).toBe('us-east-1');
  });

  it('throws naming each missing context value', () => {
    expect(() => buildTrainsApp(new App(), '111111111111')).toThrow(
      /Missing CDK context value\(s\): hostedZoneId, githubOwner/,
    );
  });
});
