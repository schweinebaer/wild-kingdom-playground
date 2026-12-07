import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' + hash routing: the built site works from any folder on any static host, with no server rules.
// The dev and preview servers listen on $PORT when a host (such as Figma Make) sets it, and accept any host name.
const port = Number(process.env.PORT) || 5173;

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port, host: true, allowedHosts: true },
  preview: { port, host: true, allowedHosts: true },
  build: {
    chunkSizeWarningLimit: 900,
    // the libraries in one file, the content in another, the pages in a third (three.js stays with the game, which loads on demand)
    rollupOptions: { output: { manualChunks: (id) => (/node_modules\/(?!three\/)/.test(id) ? 'vendor' : /\/src\/data\/[^/]+\.json$/.test(id) && !id.includes('globe-land') ? 'content' : undefined) } },
  },
});
