import type { SiteConfig } from '../src/data/config';
import type { ProjectData } from '../src/data/projects';

export interface Content { site: SiteConfig; projects: ProjectData[] }

const KEY = 'nz-admin-token';
let token: string | null = sessionStorage.getItem(KEY);

export class NeedsKey extends Error {}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/__admin/api${path}`, { ...init, headers: { ...(init.headers ?? {}), ...(token ? { 'X-Admin-Token': token } : {}) } });
  const body = await res.json().catch(() => ({}));
  if (body?.needsKey) throw new NeedsKey(body.error);
  if (!res.ok) throw new Error(body?.error ?? `Erreur ${res.status}`);
  return body as T;
}

export const api = {
  async connect(): Promise<void> {
    if (token) return;
    const { token: t } = await request<{ token: string }>('/session');
    token = t; sessionStorage.setItem(KEY, t);
  },
  setKey(k: string) { token = k.trim(); sessionStorage.setItem(KEY, token); },
  forgetKey() { token = null; sessionStorage.removeItem(KEY); },
  load: () => request<Content>('/content'),
  save: (content: Content) => request<{ savedAt: string }>('/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }),
  upload: (kind: 'image' | 'cv', file: File) => request<{ path: string }>(`/upload?kind=${kind}&filename=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file })
};
