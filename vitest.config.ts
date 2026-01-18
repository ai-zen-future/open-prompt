import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: [],
    include: [
      'packages/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
      '!**/node_modules/**',
      '!**/dist/**',
      '!**/temp/test/**',
    ],
    exclude: [
      'node_modules',
      'dist',
      '.wxt',
      'temp/test',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.{ts,js}',
        '**/*.spec.{ts,js}',
        '**/types/**',
        'temp/test/',
      ],
    },
  },
  resolve: {
    alias: {
      '@open-prompt/core': path.resolve(__dirname, './packages/core/src'),
    },
  },
});
