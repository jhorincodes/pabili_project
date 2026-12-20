import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig } from 'vite';

// Builds the whole app into one readable (NOT minified) HTML file: dist/index.html
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { dedupe: ['react', 'react-dom'] },
  build: {
    minify: false,
    cssMinify: false,
    assetsInlineLimit: 100000000,
  },
});
