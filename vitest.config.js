import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['services/**', 'utils/**', 'repositories/**'],
      exclude: [
        'utils/fileStorage.js',
        'utils/fetchWithRetry.js',
        'utils/backup.js',
        'utils/eventBus.js',
        'utils/imageUrl.js',
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});