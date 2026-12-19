import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_CONTENT,
  buildWaitlistCsv,
  csvCell,
  detectImageExtension,
  sanitizeColor,
  sanitizeEmail,
  sanitizeSiteContent,
  sanitizeUrl,
} from './cmsTypes.ts';
import {
  extractBearerToken,
  hashPassword,
  mintSessionToken,
  verifyPasswordHash,
  verifySessionToken,
} from '../server/cmsAuth.ts';

test('sanitizeUrl allows safe relative, hash, and http(s) URLs and blocks unsafe schemes', () => {
  assert.equal(sanitizeUrl('#the-concept'), '#the-concept');
  assert.equal(sanitizeUrl('hero-product.jpg'), 'hero-product.jpg');
  assert.equal(sanitizeUrl('/assets/aistudio/logo.png'), '/assets/aistudio/logo.png');
  assert.equal(sanitizeUrl('https://instagram.com/slaptite'), 'https://instagram.com/slaptite');
  assert.equal(sanitizeUrl('http://example.com/a'), 'http://example.com/a');

  assert.equal(sanitizeUrl('javascript:alert(1)', 'fallback'), 'fallback');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>', 'fallback'), 'fallback');
  assert.equal(sanitizeUrl('//evil.com/x.png', 'fallback'), 'fallback');
  assert.equal(sanitizeUrl('/assets/../secret.json', 'fallback'), 'fallback');
  assert.equal(sanitizeUrl('../etc/passwd', 'fallback'), 'fallback');
  assert.equal(sanitizeUrl('#bad hash!', 'fallback'), 'fallback');
});

test('sanitizeEmail normalizes valid emails and rejects invalid ones', () => {
  assert.equal(sanitizeEmail('  Glenn@SlapTite.COM '), 'glenn@slaptite.com');
  assert.equal(sanitizeEmail('not-an-email'), null);
  assert.equal(sanitizeEmail('missing@domain'), null);
  assert.equal(sanitizeEmail(''), null);
});

test('sanitizeColor accepts 6-digit hex colors only', () => {
  assert.equal(sanitizeColor('#E8334A', '#000000'), '#E8334A');
  assert.equal(sanitizeColor('red', '#000000'), '#000000');
  assert.equal(sanitizeColor('#fff', '#000000'), '#000000');
});

test('sanitizeSiteContent preserves valid edits and clamps out-of-range values', () => {
  const result = sanitizeSiteContent({
    brand: {
      bannerLogoHeight: 999,
      bannerLogoHeightMobile: 10,
      contactEmail: 'bad-email',
      howItWorksVideoUrl: 'javascript:alert(1)',
      autoPopupDelaySec: 1,
      siteName: 'SlapTite Studio',
    },
    hero: {
      comingSoonLabel: 'Dropping Soon',
      emblemCalibration: { x: 200, y: -5, width: 100, rotate: 90, rotateY: 0, skewY: 0 },
    },
    launching: {
      products: [
        {
          id: 'p1',
          num: '01',
          title: 'Custom Ball Cap',
          description: 'Clean fit.',
          imageUrl: '/uploads/custom.png',
          imageAlt: 'Custom cap',
          ribbon: 'NEW',
          waitlistInterest: 'Ball Caps',
          ctaLabel: 'Join',
        },
      ],
    },
  });

  assert.equal(result.brand.siteName, 'SlapTite Studio');
  assert.equal(result.brand.bannerLogoHeight, 140);
  assert.equal(result.brand.bannerLogoHeightMobile, 32);
  assert.equal(result.brand.contactEmail, DEFAULT_SITE_CONTENT.brand.contactEmail);
  assert.equal(result.brand.howItWorksVideoUrl, '');
  assert.equal(result.brand.autoPopupDelaySec, 3);
  assert.equal(result.hero.comingSoonLabel, 'Dropping Soon');
  assert.equal(result.hero.emblemCalibration.x, 95);
  assert.equal(result.hero.emblemCalibration.y, 5);
  assert.equal(result.hero.emblemCalibration.width, 45);
  assert.equal(result.hero.emblemCalibration.rotate, 45);
  assert.equal(result.launching.products.length, 1);
  assert.equal(result.launching.products[0].imageUrl, '/uploads/custom.png');
  assert.equal(result.navigation.links.length, DEFAULT_SITE_CONTENT.navigation.links.length);
});

test('detectImageExtension verifies PNG, JPEG, and WEBP magic bytes', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

  assert.deepEqual(detectImageExtension(png), { ext: '.png', mime: 'image/png' });
  assert.deepEqual(detectImageExtension(jpg), { ext: '.jpg', mime: 'image/jpeg' });
  assert.deepEqual(detectImageExtension(webp), { ext: '.webp', mime: 'image/webp' });
  assert.equal(detectImageExtension(svg), null);
  assert.equal(detectImageExtension(new Uint8Array([1, 2, 3])), null);
});

test('csvCell and buildWaitlistCsv neutralize formula injection and escape quotes', () => {
  assert.equal(csvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(csvCell('+cmd'), `"'` + `+cmd"`);
  assert.equal(csvCell('-10'), `"'-10"`);
  assert.equal(csvCell('@evil'), `"'@evil"`);
  assert.equal(csvCell('He said "hi"'), `"He said ""hi"""`);

  const csv = buildWaitlistCsv([
    {
      id: '1',
      name: '=HYPERLINK("http://x")',
      email: 'alex@example.com',
      interest: 'Ball Caps',
      source: 'modal',
      status: 'new',
      notes: 'VIP',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ]);
  assert.ok(csv.includes(`"'=HYPERLINK(""http://x"")"`));
  assert.ok(csv.startsWith('"Name","Email","Interest"'));
});

test('password hashing and session token verification work securely', () => {
  const record = hashPassword('super-strong-pass-123');
  assert.notEqual(record.hash, 'super-strong-pass-123');
  assert.equal(verifyPasswordHash('super-strong-pass-123', record), true);
  assert.equal(verifyPasswordHash('wrong-password', record), false);

  const { token } = mintSessionToken('admin');
  assert.equal(verifySessionToken(token).valid, true);
  assert.equal(verifySessionToken(token + 'tampered').valid, false);
  assert.equal(verifySessionToken(token, 'different-secret-value-123').valid, false);
  assert.equal(extractBearerToken(`Bearer ${token}`), token);
  assert.equal(extractBearerToken('Basic abc'), null);
});
