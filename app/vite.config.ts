import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/',
  plugins: [react()],
  // The changelog page imports ../CHANGELOG.md?raw. Naming only that file fails once the tests are cached.
  server: { fs: { allow: ['..'] } },
  test: {
    include: ['tests/{game,play,ui}/**/*.test.{ts,tsx}'],
  },
});
