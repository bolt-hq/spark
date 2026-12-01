import type { Layout } from './types';
import { LAYOUTS } from './types';

export type Route =
  | { name: 'list' }
  | { name: 'setup' }
  | { name: 'demo'; id?: string }
  | { name: 'control'; id: string }
  | { name: 'live'; id: string; layout?: Layout }
  | { name: 'missing' };

function cleanPath(pathname: string): string {
  const trimmed = pathname.trim();
  if (trimmed === '' || trimmed === '/') return '/';
  return trimmed.replace(/\/+$/, '');
}

export function parseRoute(pathname: string, search = ''): Route {
  const path = cleanPath(pathname);
  if (path === '/') return { name: 'list' };
  if (path === '/setup') return { name: 'setup' };
  if (path === '/demo') return { name: 'demo' };
  const demo = path.match(/^\/demo\/([A-Za-z0-9_-]{1,64})$/);
  if (demo) return { name: 'demo', id: demo[1] };
  const control = path.match(/^\/b\/([A-Za-z0-9_-]{1,64})$/);
  if (control) return { name: 'control', id: control[1] };
  const live = path.match(/^\/live\/([A-Za-z0-9_-]{1,64})$/);
  if (live) {
    const layoutParam = new URLSearchParams(search).get('layout');
    const layout = LAYOUTS.find((item) => item === layoutParam);
    return { name: 'live', id: live[1], layout };
  }
  return { name: 'missing' };
}

export function controlPath(id: string): string {
  return `/b/${id}`;
}

export function livePath(id: string, layout?: Layout): string {
  return layout ? `/live/${id}?layout=${layout}` : `/live/${id}`;
}
