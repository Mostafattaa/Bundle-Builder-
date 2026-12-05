import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    // React ships no test helpers (act) in its production build, so never
    // inherit NODE_ENV=production from the shell when running tests.
    env: { NODE_ENV: 'test' },
  },
});
