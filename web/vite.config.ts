import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5373,
    strictPort: true,
    proxy: {
      // SPA fetches use relative `/api/v1/...` paths. In production CloudFront
      // routes `/api/*` to the Lambda; in dev Vite forwards to api/src/dev.ts.
      '/api/v1': {
        target: 'http://localhost:3100',
        changeOrigin: false,
      },
    },
  },
  preview: {
    port: 4373,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
