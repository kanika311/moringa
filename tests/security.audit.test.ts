import { describe, expect, it } from 'vitest';
import { signAccessToken, verifyAccessToken } from '@/lib/jwt';
import { checkRateLimit } from '@/lib/rate-limit';
import { escapeRegex, sanitizeRichHtml, sanitizeString } from '@/lib/utils';

describe('Security & Input Hardening Audit', () => {
  it('escapes regex metacharacters cleanly to prevent ReDoS and syntax crashes', () => {
    const malicious = '(a+)+$[0-9].*+?\\';
    const escaped = escapeRegex(malicious);
    const re = new RegExp(escaped, 'i');
    expect(re.test(malicious)).toBe(true);
    expect(re.test('aaaaaaaaaaa!')).toBe(false);
  });

  it('sanitizes XSS payloads from plain strings and rich HTML', () => {
    const cleanText = sanitizeString('  Hello <script>alert(1)</script> onclick="evil()"  ');
    expect(cleanText).not.toContain('<script');
    expect(cleanText).not.toContain('onclick=');

    const cleanHtml = sanitizeRichHtml(
      '<p onclick="hack()">Safe</p><iframe src="https://evil.example"></iframe><a href="javascript:alert(1)">link</a>'
    );
    expect(cleanHtml).not.toContain('<iframe');
    expect(cleanHtml).not.toContain('onclick=');
    expect(cleanHtml.toLowerCase()).not.toContain('javascript:');
    expect(cleanHtml).toContain('Safe');
  });

  it('enforces per-key rate limits and returns Retry-After metadata', () => {
    const key = `test-rate-${Date.now()}`;
    const r1 = checkRateLimit(key, 2, 60_000);
    const r2 = checkRateLimit(key, 2, 60_000);
    const r3 = checkRateLimit(key, 2, 60_000);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
    expect(r3.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it('rejects tampered JWT tokens cleanly', async () => {
    const token = await signAccessToken({
      sub: 'user123',
      email: 'test@example.com',
      name: 'Tester',
      actorType: 'user',
    });
    const valid = await verifyAccessToken(token);
    expect(valid?.sub).toBe('user123');

    const tampered = `${token.slice(0, -4)}xxxx`;
    const invalid = await verifyAccessToken(tampered);
    expect(invalid).toBeNull();
  });
});
