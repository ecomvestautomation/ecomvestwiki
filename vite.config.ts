import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    // SOP prose is imported with ?raw and inlined; keep chunks readable rather
    // than warning on the content bundle.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          // No 'firebase/auth': nothing imports it, and naming it here would
          // pull the whole sign-in SDK back into the bundle on its own.
          firebase: ['firebase/app', 'firebase/firestore'],
          markdown: ['react-markdown', 'remark-gfm'],
        },
      },
    },
  },
  server: { port: 5180 },
});
