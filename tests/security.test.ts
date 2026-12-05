import { describe, expect, it } from 'vitest';
import { emailIsValid, safeEqual, signSession, slugify, verifySession } from '../src/lib/security';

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
