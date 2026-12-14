import type { ViteUserConfig } from 'vitest/config';

// `npm test` passes `--root .` explicitly: on Windows, vitest can otherwise end up with two
// different drive-letter casings (c:\ vs C:\) and fail with "Cannot read properties of undefined".
export default {
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} satisfies ViteUserConfig;
