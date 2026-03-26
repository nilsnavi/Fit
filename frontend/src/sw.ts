/// <reference lib="webworker" />

import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import type { PrecacheEntry } from 'workbox-precaching';
import { NavigationRoute, registerRoute, setCatchHandler } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<PrecacheEntry | string>;
};

const API_READONLY_CACHE_NAME = 'api-readonly-v2';
const APP_STATIC_CACHE_NAME = 'static-assets-v1';
const APP_IMAGE_CACHE_NAME = 'images-v1';

// Cache only read-mostly endpoints that are safe to replay from cache.
const READONLY_API_PREFIXES = [
  '/workouts',
  '/exercises',
  '/analytics',
  '/recommendations',
  '/user-settings',
  '/streaks',
  '/personal-records',
  '/workout-templates',
];

// Auth-related routes are excluded to avoid storing sensitive auth responses.
const UNSAFE_AUTH_PATH = /\/(auth|token|login|refresh)(\/|$)/i;

function isSafeReadonlyPath(pathname: string) {
  const normalizedPath = pathname.startsWith('/api/') ? pathname.slice(4) : pathname;
  return READONLY_API_PREFIXES.some((safePath) => normalizedPath.startsWith(safePath));
}

function isJsonApiRequest(request: Request) {
  const acceptHeader = request.headers.get('accept') ?? '';
  return acceptHeader.includes('application/json');
}

function hashSessionPartition(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }

  return (hash >>> 0).toString(16);
}

function getSessionPartitionKey(request: Request) {
  const auth = request.headers.get('authorization') ?? '';
  const telegramInitData = request.headers.get('x-telegram-init-data') ?? '';
  const sessionMarker = auth || telegramInitData || 'anonymous';
  return hashSessionPartition(sessionMarker);
}

const apiSafetyPlugin = {
  async cacheKeyWillBeUsed({ request }: { request: Request }) {
    const separator = request.url.includes('?') ? '&' : '?';
    return `${request.url}${separator}__sw_session=${getSessionPartitionKey(request)}`;
  },
  async cacheWillUpdate({ response }: { response: Response }) {
    if (response.status !== 200) {
      return null;
    }

    const cacheControl = response.headers.get('cache-control') ?? '';
    if (/(no-store|private)/i.test(cacheControl)) {
      return null;
    }

    return response;
  },
};

self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);

const appShellHandler = createHandlerBoundToURL('/index.html');
registerRoute(
  new NavigationRoute(appShellHandler, {
    denylist: [/^\/api\//],
  }),
);

registerRoute(
  ({ request }) =>
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'worker',
  new StaleWhileRevalidate({
    cacheName: APP_STATIC_CACHE_NAME,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 80,
        maxAgeSeconds: 7 * 24 * 60 * 60,
      }),
    ],
  }),
);

registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: APP_IMAGE_CACHE_NAME,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 120,
        maxAgeSeconds: 14 * 24 * 60 * 60,
      }),
    ],
  }),
);

registerRoute(
  ({ request, url }) => {
    if (request.method !== 'GET') {
      return false;
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
      return false;
    }

    // Prevent accidental API-cache pollution by cross-origin fetches.
    if (url.origin !== self.location.origin) {
      return false;
    }

    // Runtime API cache is scoped strictly to `/api/*`.
    if (!url.pathname.startsWith('/api/')) {
      return false;
    }

    // Do not treat navigations/assets as API entries.
    if (request.mode === 'navigate' || request.destination !== '') {
      return false;
    }

    if (UNSAFE_AUTH_PATH.test(url.pathname)) {
      return false;
    }

    return isSafeReadonlyPath(url.pathname) && isJsonApiRequest(request);
  },
  new NetworkFirst({
    cacheName: API_READONLY_CACHE_NAME,
    networkTimeoutSeconds: 4,
    plugins: [
      apiSafetyPlugin,
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 10 * 60,
      }),
    ],
  }),
);

setCatchHandler(async ({ request }) => {
  if (request.destination === 'document') {
    const fallback = await caches.match('/offline.html');
    if (fallback) {
      return fallback;
    }
  }

  return Response.error();
});
