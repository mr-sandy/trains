import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { describe, it } from 'vitest';
import { WebCertStack } from './web-cert-stack.js';

describe('WebCertStack', () => {
  const synth = () => {
    const app = new App();
    const stack = new WebCertStack(app, 'TestWebCert', {
      env: { account: '111111111111', region: 'us-east-1' },
      subdomain: 'trains.cormie.com',
      hostedZoneId: 'Z0000000000000000000',
      hostedZoneName: 'cormie.com',
    });
    return Template.fromStack(stack);
  };

  it('creates a DNS-validated ACM certificate for trains.cormie.com in the cormie.com zone', () => {
    const template = synth();
    template.hasResourceProperties('AWS::CertificateManager::Certificate', {
      DomainName: 'trains.cormie.com',
      ValidationMethod: 'DNS',
      DomainValidationOptions: [
        { DomainName: 'trains.cormie.com', HostedZoneId: 'Z0000000000000000000' },
      ],
    });
  });

  it('creates no WAF web ACL', () => {
    const template = synth();
    template.resourceCountIs('AWS::WAFv2::WebACL', 0);
  });
});
