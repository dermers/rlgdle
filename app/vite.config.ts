import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/',
  plugins: [react()],
  // The changelog page shows the file at the top of the repo.
  server: { fs: { allow: ['.', '../CHANGELOG.md'] } },
  test: {
    include: ['tests/{game,play,ui}/**/*.test.{ts,tsx}'],
  },
});
