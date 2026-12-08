import { describe, expect, it } from 'vitest';

import { readInviteLink } from './invite-link';

const SITE = 'https://vitrine.example/auth/confirm';

describe('readInviteLink', () => {
  it('reads the session the default Supabase link puts after the #', () => {
    const href = `${SITE}#access_token=abc&expires_in=3600&refresh_token=def&token_type=bearer&type=invite`;
    expect(readInviteLink(href)).toEqual({
      kind: 'session',
      accessToken: 'abc',
      refreshToken: 'def',
    });
  });

  it('reads the token_hash of a custom invite template', () => {
    expect(readInviteLink(`${SITE}?token_hash=xyz&type=invite`)).toEqual({
      kind: 'tokenHash',
      tokenHash: 'xyz',
    });
  });

  it('refuses links that are not invites or that came back with an error', () => {
    expect(readInviteLink(`${SITE}#access_token=abc&refresh_token=def&type=recovery`)).toEqual({
      kind: 'error',
    });
    expect(
      readInviteLink(`${SITE}#error=access_denied&error_code=otp_expired&error_description=x`),
    ).toEqual({ kind: 'error' });
    expect(readInviteLink(SITE)).toEqual({ kind: 'error' });
  });
});
