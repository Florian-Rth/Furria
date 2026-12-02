import { Agent } from 'node:http';
import { fileURLToPath, URL } from 'node:url';
import babel from '@rolldown/plugin-babel';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { prerenderedPagesPlugin } from './vite/prerendered-pages-plugin';
import { websitePictureHeadPlugin } from './vite/website-picture-head-plugin';

const API_PROXY_TARGET = process.env.FURRIA_API_PROXY ?? 'http://localhost:5100';
const API_PROXY_AGENT = new Agent({ keepAlive: true });

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeFileIgnorePattern: '\\.test\\.',
    }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    websitePictureHeadPlugin(),
    prerenderedPagesPlugin(),
  ],
  build: {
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
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
        agent: API_PROXY_AGENT,
      },
    },
  },
});
