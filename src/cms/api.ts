import type {
  CmsMetadata,
  MediaAsset,
  SiteContent,
  WaitlistStatus,
  WaitlistSubmission,
} from '../../shared/cmsTypes';

// Session token lives strictly in JS memory (never localStorage / sessionStorage).
let memoryToken: string | null = null;

export function setSessionToken(token: string | null): void {
  memoryToken = token;
}

export function getSessionToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore parse failure
    }
    throw new ApiError(message, res.status);
  }
  return (await res.json()) as T;
}

export interface AuthStatus {
  authenticated: boolean;
  needsSetup: boolean;
  usesEnvPassword: boolean;
}

export interface OverviewResponse {
  meta: CmsMetadata;
  stats: {
    totalWaitlist: number;
    newWaitlist: number;
    vipWaitlist: number;
    productsCount: number;
    mediaCount: number;
    byInterest: Record<string, number>;
  };
  recentWaitlist: WaitlistSubmission[];
}

export const cmsApi = {
  authStatus: () => request<AuthStatus>('/api/auth/status'),
  setupPassword: (password: string) =>
    request<{ token: string; expiresAt: number }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  login: (password: string) =>
    request<{ token: string; expiresAt: number }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  getOverview: () => request<OverviewResponse>('/api/admin/overview'),
  getContent: () => request<{ content: SiteContent; meta: CmsMetadata }>('/api/admin/content'),
  saveContent: (content: SiteContent) =>
    request<{ content: SiteContent; meta: CmsMetadata }>('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  resetContent: () =>
    request<{ content: SiteContent; meta: CmsMetadata }>('/api/admin/content/reset', {
      method: 'POST',
    }),
  listWaitlist: () => request<{ items: WaitlistSubmission[] }>('/api/admin/waitlist'),
  addWaitlist: (payload: { name: string; email: string; interest: string; notes: string }) =>
    request<{ item: WaitlistSubmission }>('/api/admin/waitlist', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateWaitlist: (id: string, patch: { status?: WaitlistStatus; notes?: string }) =>
    request<{ item: WaitlistSubmission }>(`/api/admin/waitlist/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteWaitlist: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/waitlist/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  exportWaitlistCsv: async (): Promise<void> => {
    const headers = new Headers();
    if (memoryToken) headers.set('Authorization', `Bearer ${memoryToken}`);
    const res = await fetch('/api/admin/waitlist/export.csv', { headers });
    if (!res.ok) throw new ApiError('Failed to export CSV.', res.status);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `slaptite-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
  listMedia: () => request<{ items: MediaAsset[] }>('/api/admin/media'),
  uploadMedia: (name: string, dataUrl: string) =>
    request<{ item: MediaAsset }>('/api/admin/media', {
      method: 'POST',
      body: JSON.stringify({ name, dataUrl }),
    }),
  deleteMedia: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export function resolvePreviewUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    return url;
  }
  return `/${url}`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
