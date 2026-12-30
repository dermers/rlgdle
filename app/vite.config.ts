import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/rlgdle/',
  plugins: [react()],
  test: {
    include: ['tests/{game,play,ui}/**/*.test.{ts,tsx}'],
  },
});
