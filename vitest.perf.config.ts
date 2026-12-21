import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve('./src'),
    },
  },
  test: {
    globals: true,
    maxWorkers: 1,
    include: [
      'src/tests/FinalSprintValidation044.test.ts',
      'src/tests/PerformanceOptimization043C.test.ts',
      'src/tests/SearchColdStartOptimization050.test.ts',
    ],
    exclude: ['**/node_modules/**'],
  },
});
