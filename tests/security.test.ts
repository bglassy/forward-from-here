import { describe, expect, it } from 'vitest';
import { emailIsValid, safeEqual, signEmailToken, signSession, slugify, verifyEmailToken, verifySession } from '../src/lib/security';

describe('session signatures', () => {
  it('accepts a valid unexpired session', async () => {
    const token = await signSession('a sufficiently long session secret', 5000);
    await expect(verifySession('a sufficiently long session secret', token, 1000)).resolves.toBe(true);
  });
  it('rejects tampering, wrong secrets, and expired sessions', async () => {
    const token = await signSession('a sufficiently long session secret', 5000);
    await expect(verifySession('a sufficiently long session secret', `${token}x`, 1000)).resolves.toBe(false);
    await expect(verifySession('different secret', token, 1000)).resolves.toBe(false);
    await expect(verifySession('a sufficiently long session secret', token, 5000)).resolves.toBe(false);
  });
  it('keeps site, admin, and unsubscribe tokens scoped to their purpose', async () => {
    const token = await signSession('a sufficiently long session secret', 5000, 'site');
    await expect(verifySession('a sufficiently long session secret', token, 1000, 'site')).resolves.toBe(true);
    await expect(verifySession('a sufficiently long session secret', token, 1000, 'admin')).resolves.toBe(false);
  });
  it('signs unsubscribe tokens for the subscriber address', async () => {
    const token = await signEmailToken('a sufficiently long session secret', 'Reader@Example.com', Date.now() + 60000);
    await expect(verifyEmailToken('a sufficiently long session secret', token)).resolves.toBe('reader@example.com');
    await expect(verifyEmailToken('another session secret', token)).resolves.toBeNull();
  });
});

describe('input helpers', () => {
  it('creates URL-friendly slugs', () => expect(slugify('A New Beginning, From Here!')).toBe('a-new-beginning-from-here'));
  it('validates email shape and length', () => {
    expect(emailIsValid('reader@example.com')).toBe(true);
    expect(emailIsValid('bad address')).toBe(false);
    expect(emailIsValid(`${'a'.repeat(250)}@example.com`)).toBe(false);
  });
  it('compares credentials without early length exit', () => {
    expect(safeEqual('secret', 'secret')).toBe(true);
    expect(safeEqual('secret', 'secreT')).toBe(false);
    expect(safeEqual('short', 'much-longer')).toBe(false);
  });
});
