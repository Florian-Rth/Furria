import { Agent } from 'node:http';
import { fileURLToPath, URL } from 'node:url';
import babel from '@rolldown/plugin-babel';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const API_PROXY_TARGET = process.env.FURRIA_API_PROXY ?? 'http://localhost:5100';
const API_PROXY_AGENT = new Agent({ keepAlive: true });

const SCREEN_BACKGROUND = '#F1F2F4';
const PRECACHE_FILE_LIMIT_BYTES = 6 * 1024 * 1024;
const PICTURE_CACHE_ENTRIES = 4000;
const PICTURE_CACHE_SECONDS = 14 * 24 * 60 * 60;

export default defineConfig(({ mode }) => ({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeFileIgnorePattern: '\\.test\\.',
    }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      disable: mode === 'native',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'FURRIA Club',
        short_name: 'FURRIA',
        description: 'Der Mitgliederbereich des FCC.',
        lang: 'de',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        handle_links: 'preferred',
        launch_handler: { client_mode: ['navigate-existing', 'auto'] },
        orientation: 'portrait',
        background_color: SCREEN_BACKGROUND,
        theme_color: SCREEN_BACKGROUND,
        categories: ['social', 'lifestyle'],
        prefer_related_applications: false,
        related_applications: [{ platform: 'webapp', url: '/manifest.webmanifest' }],
        icons: [
          { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/app-icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          { name: 'Kalender', url: '/calendar' },
          { name: 'Neuigkeiten', url: '/news' },
          { name: 'Galerie', url: '/gallery' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2}'],
        globIgnores: ['config.js', 'push-worker.js', 'app-update-worker.js'],
        importScripts: ['push-worker.js', 'app-update-worker.js'],
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/\.well-known\//],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: PRECACHE_FILE_LIMIT_BYTES,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname === '/config.js',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'runtime-config' },
          },
          {
            urlPattern: ({ url }) =>
              /^\/api\/media\/\d+\/(small|medium|large|poster)$/.test(url.pathname) &&
              !url.searchParams.has('download'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'media-pictures',
              expiration: {
                maxEntries: PICTURE_CACHE_ENTRIES,
                maxAgeSeconds: PICTURE_CACHE_SECONDS,
                purgeOnQuotaError: true,
              },
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    response.status === 200 &&
                    (response.headers.get('Cache-Control') ?? '').includes('immutable')
                      ? response
                      : null,
                },
              ],
            },
          },
        ],
      },
    }),
  ],
  build: {
    chunkImportMap: true,
    rolldownOptions: {
      output: { strictExecutionOrder: true },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    warmup: {
      clientFiles: ['./index.html', './src/**/*.{ts,tsx}', '!./src/**/*.test.{ts,tsx}'],
    },
    port: 3001,
    strictPort: true,
    watch: {
      ignored: ['**/android/**', '**/ios/**'],
    },
    proxy: {
      '/api': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
        agent: API_PROXY_AGENT,
      },
    },
  },
}));
