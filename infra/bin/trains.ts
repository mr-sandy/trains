#!/usr/bin/env node
import { App } from 'aws-cdk-lib';
import { buildTrainsApp } from '../lib/trains-app.js';

const account = process.env.CDK_DEFAULT_ACCOUNT;
if (!account) {
  throw new Error(
    'CDK_DEFAULT_ACCOUNT is not set. ' +
      'Run: export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)',
  );
}

buildTrainsApp(new App(), account);
