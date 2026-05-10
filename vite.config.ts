import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Subdomain deploy → root path. No basePath needed.
// (For project-page sub-paths like `username.github.io/repo/`, set base to `/repo/`.)
export default defineConfig({
  base: '/',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: { port: 5173 },
});
