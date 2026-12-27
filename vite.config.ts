import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so the build works from any folder (GitHub Pages, Capacitor).
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 2000 },
});
