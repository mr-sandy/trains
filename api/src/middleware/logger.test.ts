import { describe, expect, it } from 'vitest';
import { redact } from './logger.js';

describe('redact', () => {
  it('masks cookie, authorization and the trains_session key, case-insensitively', () => {
    expect(
      redact({
        Cookie: 'trains_session=abc',
        authorization: 'Bearer x',
        trains_session: 'abc',
        'user-agent': 'vitest',
      }),
    ).toEqual({
      Cookie: '[REDACTED]',
      authorization: '[REDACTED]',
      trains_session: '[REDACTED]',
      'user-agent': 'vitest',
    });
  });
});
