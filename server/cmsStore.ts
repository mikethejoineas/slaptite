import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_SITE_CONTENT,
  sanitizeEmail,
  sanitizeSiteContent,
  type CmsMetadata,
  type MediaAsset,
  type SiteContent,
  type WaitlistStatus,
  type WaitlistSubmission,
} from '../shared/cmsTypes.ts';
import type { PasswordHashRecord } from './cmsAuth.ts';

interface CmsDatabase {
  content: SiteContent;
  meta: CmsMetadata;
  waitlist: WaitlistSubmission[];
  uploadedMedia: MediaAsset[];
  adminPassword: PasswordHashRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'cms-db.json');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

function createInitialDb(): CmsDatabase {
  return {
    content: structuredClone(DEFAULT_SITE_CONTENT),
    meta: {
      version: 1,
      updatedAt: new Date().toISOString(),
    },
    waitlist: [],
    uploadedMedia: [],
    adminPassword: null,
  };
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let cachedDb: CmsDatabase | null = null;

function readDb(): CmsDatabase {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    writeDb(initial);
    cachedDb = initial;
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    cachedDb = {
      content: sanitizeSiteContent(parsed.content ?? DEFAULT_SITE_CONTENT),
      meta: {
        version: typeof parsed.meta?.version === 'number' ? parsed.meta.version : 1,
        updatedAt:
          typeof parsed.meta?.updatedAt === 'string'
            ? parsed.meta.updatedAt
            : new Date().toISOString(),
      },
      waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : [],
      uploadedMedia: Array.isArray(parsed.uploadedMedia) ? parsed.uploadedMedia : [],
      adminPassword: parsed.adminPassword ?? null,
    };
    return cachedDb;
  } catch {
    const fallback = createInitialDb();
    writeDb(fallback);
    cachedDb = fallback;
    return fallback;
  }
}

function writeDb(db: CmsDatabase): void {
  ensureDirectories();
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

export function getSiteContent(): { content: SiteContent; meta: CmsMetadata } {
  const db = readDb();
  return { content: db.content, meta: db.meta };
}

export function saveSiteContent(rawContent: unknown): { content: SiteContent; meta: CmsMetadata } {
  const db = readDb();
  const sanitized = sanitizeSiteContent(rawContent);
  db.content = sanitized;
  db.meta = {
    version: db.meta.version + 1,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return { content: db.content, meta: db.meta };
}

export function resetSiteContent(): { content: SiteContent; meta: CmsMetadata } {
  return saveSiteContent(DEFAULT_SITE_CONTENT);
}

export function getAdminPasswordHash(): PasswordHashRecord | null {
  return readDb().adminPassword;
}

export function setAdminPasswordHash(record: PasswordHashRecord): void {
  const db = readDb();
  db.adminPassword = record;
  writeDb(db);
}

export function listWaitlist(): WaitlistSubmission[] {
  return [...readDb().waitlist].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addWaitlistSubmission(input: {
  name?: unknown;
  email: unknown;
  interest?: unknown;
  source?: 'inline' | 'modal' | 'manual';
  notes?: unknown;
}): WaitlistSubmission | { error: string } {
  const email = sanitizeEmail(input.email);
  if (!email) return { error: 'Please provide a valid email address.' };
  const name = typeof input.name === 'string' ? input.name.trim().slice(0, 120) : '';
  const interest =
    typeof input.interest === 'string' && input.interest.trim()
      ? input.interest.trim().slice(0, 80)
      : 'General Waitlist';
  const notes = typeof input.notes === 'string' ? input.notes.trim().slice(0, 500) : '';
  const source = input.source ?? 'inline';

  const db = readDb();
  const existing = db.waitlist.find((w) => w.email === email);
  if (existing) {
    if (name && !existing.name) existing.name = name;
    if (interest && interest !== 'General Waitlist') existing.interest = interest;
    writeDb(db);
    return existing;
  }

  const record: WaitlistSubmission = {
    id: `wl_${crypto.randomUUID()}`,
    name,
    email,
    interest,
    source,
    status: 'new',
    notes,
    createdAt: new Date().toISOString(),
  };
  db.waitlist.unshift(record);
  writeDb(db);
  return record;
}

export function updateWaitlistSubmission(
  id: string,
  patch: { status?: unknown; notes?: unknown }
): WaitlistSubmission | null {
  const db = readDb();
  const row = db.waitlist.find((w) => w.id === id);
  if (!row) return null;
  if (patch.status === 'new' || patch.status === 'contacted' || patch.status === 'vip') {
    row.status = patch.status as WaitlistStatus;
  }
  if (typeof patch.notes === 'string') {
    row.notes = patch.notes.trim().slice(0, 500);
  }
  writeDb(db);
  return row;
}

export function deleteWaitlistSubmission(id: string): boolean {
  const db = readDb();
  const before = db.waitlist.length;
  db.waitlist = db.waitlist.filter((w) => w.id !== id);
  if (db.waitlist.length === before) return false;
  writeDb(db);
  return true;
}

export function listMediaAssets(): MediaAsset[] {
  ensureDirectories();
  const db = readDb();
  const uploaded = db.uploadedMedia.filter((m) => {
    const filename = path.basename(m.url);
    const full = path.resolve(UPLOADS_DIR, filename);
    return full.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(full);
  });

  const siteAssets: MediaAsset[] = [];
  const imgExt = /\.(png|jpe?g|webp)$/i;

  if (fs.existsSync(PUBLIC_DIR)) {
    for (const entry of fs.readdirSync(PUBLIC_DIR, { withFileTypes: true })) {
      if (entry.isFile() && imgExt.test(entry.name)) {
        const stat = fs.statSync(path.join(PUBLIC_DIR, entry.name));
        siteAssets.push({
          id: `site_${entry.name}`,
          name: entry.name,
          url: entry.name,
          source: 'site',
          sizeBytes: stat.size,
        });
      }
    }
  }

  const aiStudioDir = path.join(PUBLIC_DIR, 'assets', 'aistudio');
  if (fs.existsSync(aiStudioDir)) {
    for (const entry of fs.readdirSync(aiStudioDir, { withFileTypes: true })) {
      if (entry.isFile() && imgExt.test(entry.name)) {
        const stat = fs.statSync(path.join(aiStudioDir, entry.name));
        siteAssets.push({
          id: `aistudio_${entry.name}`,
          name: entry.name,
          url: `/assets/aistudio/${entry.name}`,
          source: 'site',
          sizeBytes: stat.size,
        });
      }
    }
  }

  return [...uploaded, ...siteAssets];
}

export function saveUploadedMedia(
  originalName: string,
  buffer: Buffer,
  ext: string,
  mimeType: string
): MediaAsset {
  ensureDirectories();
  const safeBase = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 48) || 'image';
  const storedName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeBase}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, storedName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload path.');
  }
  fs.writeFileSync(targetPath, buffer);
  const asset: MediaAsset = {
    id: `up_${crypto.randomUUID()}`,
    name: path.basename(originalName).slice(0, 80) || storedName,
    url: `/uploads/${storedName}`,
    source: 'uploaded',
    sizeBytes: buffer.length,
    mimeType,
    createdAt: new Date().toISOString(),
  };
  const db = readDb();
  db.uploadedMedia.unshift(asset);
  writeDb(db);
  return asset;
}

export function deleteUploadedMedia(id: string): boolean {
  ensureDirectories();
  const db = readDb();
  const idx = db.uploadedMedia.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  const [removed] = db.uploadedMedia.splice(idx, 1);
  writeDb(db);
  const filename = path.basename(removed.url);
  const full = path.resolve(UPLOADS_DIR, filename);
  if (full.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(full)) {
    fs.unlinkSync(full);
  }
  return true;
}

export function getUploadsDir(): string {
  ensureDirectories();
  return UPLOADS_DIR;
}
