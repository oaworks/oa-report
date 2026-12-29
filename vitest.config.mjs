import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Tests live next to the code they test, e.g. src/js/actions/mailto.js
    // is tested by src/js/actions/mailto.test.js
    include: ['src/js/**/*.test.js'],
    // Tests run in Node by default. A test file that needs the DOM opts in with
    // a `// @vitest-environment jsdom` comment at the top of the file
    environment: 'node',
    coverage: {
      // html is what the Vitest UI's coverage tab displays
      reporter: ['text', 'html'],
      include: ['src/js/**/*.js'],
      exclude: ['src/js/**/*.test.js'],
    },
  },
});
