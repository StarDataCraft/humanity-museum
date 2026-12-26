import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const single = !!process.env.SINGLE;
// base './' lets the build run from any folder on any static host.
export default defineConfig({
  base: './',
  plugins: [react(), ...(single ? [{ name: 'no-pwa', transformIndexHtml: (h: string) => h.replace(/<!--PWA-->[\s\S]*<!--\/PWA-->/, '') }, viteSingleFile()] : [])],
  build: {
    target: ['es2019', 'safari13', 'chrome79'],
    assetsDir: "assets",
    outDir: single ? 'dist-single' : 'dist',
    assetsInlineLimit: single ? 1e8 : 0,
    copyPublicDir: !single,
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
