import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the built app works from any folder on a web server.
  base: './',
  // host: true → also reachable from other devices on the same Wi-Fi, at
  // http://<this computer's Wi-Fi address>:5173 (npm run dev) or :4173 (npm run preview).
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  build: {
    // The V4 engine (~240 KB) and the category data (~330 KB) are large by design.
    chunkSizeWarningLimit: 1200,
  },
});
