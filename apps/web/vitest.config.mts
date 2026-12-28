import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const testOrigin = 'https://linguistix.test';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: testOrigin } },
    env: { NEXT_PUBLIC_BACKEND_URL: testOrigin },
    setupFiles: ['./test/setup.ts'],
    clearMocks: true,
  },
});
