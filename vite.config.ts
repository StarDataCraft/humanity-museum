import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// base './' lets the build run from any folder on any static host.
export default defineConfig({ base: './', plugins: [react()], build: { target: ['es2019', 'safari13', 'chrome79'], assetsInlineLimit: 0 }, test: { environment: 'node', include: ['tests/**/*.test.ts'] } });
