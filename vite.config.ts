import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/  ·  https://vitest.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: {
    environment: 'jsdom', // fake browser DOM, so components can render in Node
    include: ['src/**/*.test.{ts,tsx}'], // unit tests only; e2e/ belongs to Playwright
    setupFiles: ['./src/test/setup.ts'],
    // `npm run test:ci` (used by Jenkins) runs in mode 'ci' and also writes a JUnit XML report.
    // Jenkins reads it to show test results, trends and the names of failed tests.
    reporters:
      mode === 'ci'
        ? [
            'default',
            [
              'junit',
              {
                // Jenkins splits a class name at the last dot into package + class, so
                // 'src/todos/todosReducer.test.ts' becomes 'src.todos.todosReducer':
                // package 'src.todos' (the folder), class 'todosReducer' (the file).
                classnameTemplate: ({ filename }: { filename: string }) =>
                  filename.replace(/\.test\.tsx?$/, '').replaceAll('/', '.'),
              },
            ],
          ]
        : ['default'],
    outputFile: { junit: 'reports/junit.xml' },
    // Code coverage, also only in mode 'ci': which lines of src/ the tests actually ran.
    coverage: {
      enabled: mode === 'ci',
      provider: 'v8', // Node's built-in coverage (@vitest/coverage-v8), no code instrumentation
      include: ['src/**/*.{ts,tsx}'], // every source file, even ones no test imports
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'], // entry point and tests
      // 'text' prints a table in the log; 'cobertura' writes the XML the Jenkins Coverage plugin reads.
      reporter: ['text', 'cobertura'],
      reportsDirectory: 'reports/coverage',
      // Write the report even when a test fails (Vitest's default: only when all tests pass),
      // so Jenkins' Coverage page exists on red builds too.
      reportOnFailure: true,
      // The quality gate: below any of these, Vitest exits 1 and the Test stage fails.
      // Set at today's coverage, so a deleted or skipped test fails the build. Raise them as coverage grows.
      thresholds: {
        statements: 94,
        branches: 100,
        functions: 94,
        lines: 93,
      },
    },
  },
}))
