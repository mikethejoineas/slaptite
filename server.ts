import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  extractBearerToken,
  hasEnvAdminPassword,
  hashPassword,
  mintSessionToken,
  verifyEnvPassword,
  verifyPasswordHash,
  verifySessionToken,
} from './server/cmsAuth.ts';
import {
  addWaitlistSubmission,
  deleteUploadedMedia,
  deleteWaitlistSubmission,
  getAdminPasswordHash,
  getSiteContent,
  getUploadsDir,
  listMediaAssets,
  listWaitlist,
  resetSiteContent,
  saveSiteContent,
  saveUploadedMedia,
  setAdminPasswordHash,
  updateWaitlistSubmission,
} from './server/cmsStore.ts';
import { buildWaitlistCsv, detectImageExtension } from './shared/cmsTypes.ts';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

// Simple in-memory rate limiter for auth & public waitlist endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const verified = verifySessionToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded media cleanly
  app.use('/uploads', express.static(getUploadsDir(), { fallthrough: false, maxAge: '7d' }));

  // ---- PUBLIC CMS & WAITLIST API ----
  app.get('/api/cms/public', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getSiteContent());
  });

  app.post('/api/waitlist', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`wl:${ip}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a moment and try again.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    // Honeypot trap
    if (typeof body.company === 'string' && body.company.trim() !== '') {
      res.status(200).json({ ok: true });
      return;
    }
    const source = body.source === 'modal' ? 'modal' : 'inline';
    const result = addWaitlistSubmission({
      name: body.name,
      email: body.email,
      interest: body.interest,
      source,
    });
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ ok: true, id: result.id });
  });

  // ---- AUTH API ----
  app.get('/api/auth/status', (req, res) => {
    const envConfigured = hasEnvAdminPassword();
    const hashExists = Boolean(getAdminPasswordHash());
    const token = extractBearerToken(req.headers.authorization);
    const authenticated = token ? verifySessionToken(token).valid : false;
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authenticated,
      needsSetup: !envConfigured && !hashExists,
      usesEnvPassword: envConfigured,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`auth:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many attempts. Please try again shortly.' });
      return;
    }
    if (hasEnvAdminPassword()) {
      res.status(403).json({
        error: 'Admin password is already managed by CMS_ADMIN_PASSWORD environment secret.',
      });
      return;
    }
    if (getAdminPasswordHash()) {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    setAdminPasswordHash(hashPassword(password));
    const session = mintSessionToken('admin');
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`auth:${ip}`, 12, 60_000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter your admin password.' });
      return;
    }

    let ok = false;
    if (hasEnvAdminPassword()) {
      // Env secret always overrides claimed fallback hash
      ok = verifyEnvPassword(password);
    } else {
      const stored = getAdminPasswordHash();
      if (!stored) {
        res.status(409).json({ error: 'Admin password is not configured yet.', needsSetup: true });
        return;
      }
      ok = verifyPasswordHash(password, stored);
    }

    if (!ok) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }
    const session = mintSessionToken('admin');
    res.json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/auth/change-password', requireAdmin, (req, res) => {
    if (hasEnvAdminPassword()) {
      res.status(403).json({
        error: 'Update CMS_ADMIN_PASSWORD in Settings -> Secrets to change this password.',
      });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const stored = getAdminPasswordHash();
    if (!stored || !verifyPasswordHash(currentPassword, stored)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    setAdminPasswordHash(hashPassword(newPassword));
    res.json({ ok: true });
  });

  // ---- PROTECTED ADMIN CMS API ----
  app.get('/api/admin/content', requireAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getSiteContent());
  });

  app.put('/api/admin/content', requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const updated = saveSiteContent(body.content ?? body);
    res.json(updated);
  });

  app.post('/api/admin/content/reset', requireAdmin, (_req, res) => {
    res.json(resetSiteContent());
  });

  app.get('/api/admin/waitlist', requireAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ items: listWaitlist() });
  });

  app.post('/api/admin/waitlist', requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const result = addWaitlistSubmission({
      name: body.name,
      email: body.email,
      interest: body.interest,
      notes: body.notes,
      source: 'manual',
    });
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ item: result });
  });

  app.patch('/api/admin/waitlist/:id', requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const updated = updateWaitlistSubmission(req.params.id, {
      status: body.status,
      notes: body.notes,
    });
    if (!updated) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    res.json({ item: updated });
  });

  app.delete('/api/admin/waitlist/:id', requireAdmin, (req, res) => {
    const ok = deleteWaitlistSubmission(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/waitlist/export.csv', requireAdmin, (_req, res) => {
    const csv = buildWaitlistCsv(listWaitlist());
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="slaptite-waitlist.csv"');
    res.send(csv);
  });

  app.get('/api/admin/media', requireAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ items: listMediaAssets() });
  });

  app.post('/api/admin/media', requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const name = typeof body.name === 'string' ? body.name : 'upload.png';
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, and WEBP image uploads are supported.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
      return;
    }
    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Invalid or corrupted image file.' });
      return;
    }
    try {
      const asset = saveUploadedMedia(name, buffer, detected.ext, detected.mime);
      res.status(201).json({ item: asset });
    } catch {
      res.status(500).json({ error: 'Failed to save uploaded image.' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const ok = deleteUploadedMedia(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Uploaded asset not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const { content, meta } = getSiteContent();
    const waitlist = listWaitlist();
    const media = listMediaAssets();
    const byInterest: Record<string, number> = {};
    let newCount = 0;
    let vipCount = 0;
    for (const row of waitlist) {
      byInterest[row.interest] = (byInterest[row.interest] || 0) + 1;
      if (row.status === 'new') newCount += 1;
      if (row.status === 'vip') vipCount += 1;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      meta,
      stats: {
        totalWaitlist: waitlist.length,
        newWaitlist: newCount,
        vipWaitlist: vipCount,
        productsCount: content.launching.products.length,
        mediaCount: media.length,
        byInterest,
      },
      recentWaitlist: waitlist.slice(0, 6),
    });
  });

  // Return clean JSON 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---- FRONTEND SERVING (DEV VITE MIDDLEWARE / PROD DIST) ----
  const rootDir = process.cwd();
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get(['/admin', '/admin/*'], async (req, res, next) => {
      try {
        const htmlPath = path.resolve(rootDir, 'admin.html');
        const template = fs.readFileSync(htmlPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.get('*', async (req, res, next) => {
      try {
        const htmlPath = path.resolve(rootDir, 'index.html');
        const template = fs.readFileSync(htmlPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(rootDir, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get(['/admin', '/admin/*'], (_req, res) => {
      res.sendFile(path.join(distDir, 'admin.html'));
    });

    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Error handler (no stack traces leaked)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const msg = err instanceof Error ? err.message : 'Unexpected server error';
    if (msg.includes('entity too large')) {
      res.status(413).json({ error: 'Upload payload is too large (max 5 MB image).' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SlapTite server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
