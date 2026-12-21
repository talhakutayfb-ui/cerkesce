import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve('./src'),
    },
  },
  test: { globals: true,
    testTimeout: 15000,
    include: ['src/tests/**/*.test.ts', 'src/repository/**/*.test.ts'],
    exclude: [
      'src/tests/smoke/**',
      'src/tests/api/**',
      'src/tests/certification/**',
      'src/tests/ui/**',
      'src/tests/P5S5_02_GraphTraversal.test.ts',
      'src/tests/certification/**',
      '**/node_modules/**',
      'src/tests/domain/DialectAnalytics.test.ts',
      'src/tests/domain/ConceptGraph.test.ts',
      'src/tests/FinalSprintValidation044.test.ts',
      'src/tests/PerformanceOptimization043C.test.ts',
      'src/tests/SearchColdStartOptimization050.test.ts',
    ],
  },
});






