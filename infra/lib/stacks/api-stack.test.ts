import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { ApiStack } from './api-stack.js';

describe('ApiStack', () => {
  const synth = () => {
    const app = new App();
    const env = { account: '111111111111', region: 'eu-west-2' };
    const api = new ApiStack(app, 'TestApi', { env });
    return Template.fromStack(api);
  };

  it('creates the Lambda with Node 22, arm64, 512MB, reserved concurrency 10', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Lambda::Function', {
      Runtime: 'nodejs22.x',
      Architectures: ['arm64'],
      MemorySize: 512,
      ReservedConcurrentExecutions: 10,
      Timeout: 10,
    });
  });

  it('exposes a Function URL with AuthType NONE (CloudFront fronts auth)', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Lambda::Url', {
      AuthType: 'NONE',
    });
  });

  it('passes JWT_KEY_PARAM and PASSWORD_HASH_PARAM env vars under /trains/', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Lambda::Function', {
      Environment: {
        Variables: Match.objectLike({
          JWT_KEY_PARAM: '/trains/jwt-key',
          PASSWORD_HASH_PARAM: '/trains/password-hash',
        }),
      },
    });
  });

  it('declares an explicit LogGroup with 14-day retention', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Logs::LogGroup', {
      LogGroupName: '/aws/lambda/trains-api',
      RetentionInDays: 14,
    });
  });

  it('grants SSM GetParameter scoped to parameter/trains/* (not *)', () => {
    const template = synth();
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: Match.objectLike({
        Statement: Match.arrayWith([
          Match.objectLike({
            Action: Match.arrayWith(['ssm:GetParameter', 'ssm:GetParameters']),
            Resource: Match.stringLikeRegexp('parameter/trains/\\*'),
          }),
        ]),
      }),
    });
  });

  it('grants kms:Decrypt only when called via the SSM service', () => {
    const template = synth();
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: Match.objectLike({
        Statement: Match.arrayWith([
          Match.objectLike({
            Action: 'kms:Decrypt',
            Condition: {
              StringEquals: { 'kms:ViaService': 'ssm.eu-west-2.amazonaws.com' },
            },
          }),
        ]),
      }),
    });
  });

  it('grants no dynamodb actions', () => {
    const template = synth();
    expect(JSON.stringify(template.findResources('AWS::IAM::Policy'))).not.toMatch(/dynamodb:/);
  });

  it('uses JSON logging format', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Lambda::Function', {
      LoggingConfig: Match.objectLike({ LogFormat: 'JSON' }),
    });
  });
});
