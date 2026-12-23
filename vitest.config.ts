import { defineConfig } from 'vitest/config';

// Two projects: `unit` needs nothing built; `dist` runs against ./dist after `npm run build`.
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] } },
      { test: { name: 'dist', include: ['tests/dist/**/*.test.ts'] } },
    ],
  },
});
