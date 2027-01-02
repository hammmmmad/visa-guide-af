'use strict';

/* Visa Guide AF — PWA service worker (installable app + offline shell) */
const CACHE_NAME = 'vgaf-pwa-v12';
const CORE_ASSETS = [
  '/',
  '/offline',
  '/ai',
  '/app.css',
  '/app.js',
  '/ai.css',
  '/ai.js',
  '/motion.css',
  '/motion.js',
  '/experience.css',
  '/experience.js',
  '/experience-pages.css',
  '/experience-pages.js',
  '/vendor/gsap.min.js',
  '/vendor/ScrollTrigger.min.js',
  '/vendor/lenis.min.js',
  '/vendor/world-land.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/favicon-32.png',
  '/images/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // App navigation: network first, fallback to cached page or offline shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const shell = await caches.match('/');
        if (shell) return shell;
        return (await caches.match('/offline')) || new Response('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>Visa Guide AF</title><body style="font-family:sans-serif;text-align:center;padding:40px;color:#C30000"><h2>اتصال انترنت برقرار نیست</h2><p>لطفاً اتصال خود را بررسی کرده و دوباره تلاش کنید.</p></body></html>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      })
    );
    return;
  }

  // Static assets: stale-while-revalidate so updates arrive without stale files.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
