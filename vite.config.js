import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The catalog API (server/index.js) runs on its own port; the dev server and
  // `vite preview` forward /api to it, so the app always fetches same-origin /api/catalog.
  server: { proxy: { '/api': `http://localhost:${process.env.API_PORT || 3001}` } },
});
