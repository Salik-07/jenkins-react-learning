import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/  ·  https://vitest.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: {
    environment: 'jsdom', // fake browser DOM, so components can render in Node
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
  },
}))
