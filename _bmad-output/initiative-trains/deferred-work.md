- source_plan: `_bmad-output/initiative-trains/tickets/epic-onboard-live-etas/tickets/story-sandy-signs-in-to-trains-at-trains-cormie-com-plan.md`
  summary: Lock the trains-api Lambda Function URL to CloudFront (OAC with AWS_IAM auth on the URL) so it cannot be called directly.
  evidence: Synthesised TrainsApi has lambda:InvokeFunctionUrl and lambda:InvokeFunction permissions with Principal "*" (from addFunctionUrl authType NONE); the CloudFront-scoped CfnPermission adds nothing. INV-2 still holds via the app's session gate, and gigbuddy has the same gap.
