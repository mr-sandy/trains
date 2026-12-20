import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { WebStack } from './web-stack.js';

describe('WebStack', () => {
  const synth = () => {
    const app = new App();
    const stack = new WebStack(app, 'TestWeb', {
      env: { account: '111111111111', region: 'eu-west-2' },
      subdomain: 'trains.cormie.com',
      hostedZoneId: 'Z0000000000000000000',
      hostedZoneName: 'cormie.com',
      certificateArn: 'arn:aws:acm:us-east-1:111111111111:certificate/abc',
      lambdaFunctionArn: 'arn:aws:lambda:eu-west-2:111111111111:function:trains-api',
      lambdaFunctionUrlDomain: 'abcdef.lambda-url.eu-west-2.on.aws',
    });
    return Template.fromStack(stack);
  };

  it('creates a private S3 bucket with BlockPublicAccess fully on', () => {
    const template = synth();
    template.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
  });

  it('serves trains.cormie.com over HTTPS only, routing /api/* uncached to the Lambda URL', () => {
    const template = synth();
    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        Aliases: ['trains.cormie.com'],
        ViewerCertificate: Match.objectLike({
          AcmCertificateArn: 'arn:aws:acm:us-east-1:111111111111:certificate/abc',
          MinimumProtocolVersion: 'TLSv1.2_2021',
          SslSupportMethod: 'sni-only',
        }),
        DefaultCacheBehavior: Match.objectLike({ ViewerProtocolPolicy: 'redirect-to-https' }),
        CacheBehaviors: Match.arrayWith([
          Match.objectLike({
            PathPattern: '/api/*',
            ViewerProtocolPolicy: 'redirect-to-https',
            // CACHING_DISABLED managed policy ID — proves API responses are never cached
            CachePolicyId: '4135ea2d-6df8-44a3-9df3-4b5a84be39ad',
          }),
        ]),
        Origins: Match.arrayWith([
          Match.objectLike({
            DomainName: 'abcdef.lambda-url.eu-west-2.on.aws',
            CustomOriginConfig: Match.objectLike({ OriginProtocolPolicy: 'https-only' }),
          }),
        ]),
      }),
    });
  });

  it('has no CustomErrorResponses, so /api/* 403/404s are not rewritten to index.html', () => {
    const template = synth();
    const dist = Object.values(template.findResources('AWS::CloudFront::Distribution'))[0];
    expect(dist?.Properties.DistributionConfig.CustomErrorResponses).toBeUndefined();
  });

  it('creates a CAA record restricting issuance to amazon.com', () => {
    const template = synth();
    template.hasResourceProperties('AWS::Route53::RecordSet', {
      Type: 'CAA',
      ResourceRecords: Match.arrayWith([Match.stringLikeRegexp('amazon\\.com')]),
    });
  });

  it('creates A and AAAA alias records for the subdomain', () => {
    const template = synth();
    template.resourceCountIs('AWS::Route53::RecordSet', 3); // A, AAAA, CAA
    template.hasResourceProperties('AWS::Route53::RecordSet', { Type: 'A' });
    template.hasResourceProperties('AWS::Route53::RecordSet', { Type: 'AAAA' });
  });

  it('creates a Lambda::Permission letting this distribution invoke the Function URL (not a lock: the URL stays public)', () => {
    const template = synth();
    // SourceArn is a CloudFormation intrinsic referencing this distribution. ApiStack's
    // authType NONE also grants Principal "*", so this does not restrict direct hits.
    template.hasResourceProperties('AWS::Lambda::Permission', {
      Action: 'lambda:InvokeFunctionUrl',
      FunctionUrlAuthType: 'NONE',
      Principal: '*',
      SourceArn: Match.objectLike({}),
    });
  });

  it('attaches no WAF web ACL', () => {
    const template = synth();
    const dist = Object.values(template.findResources('AWS::CloudFront::Distribution'))[0];
    expect(dist?.Properties.DistributionConfig.WebACLId).toBeUndefined();
  });
});
