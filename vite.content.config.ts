import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

/**
 * Separate Vite config for the content script.
 * Content scripts in Chrome MV3 CANNOT be ES modules — they must be
 * fully self-contained IIFE bundles with all dependencies inlined.
 */
export default defineConfig({
  plugins: [react()],

  define: {
    'process.env.NODE_ENV': '"production"',
  },

  build: {
    outDir: 'dist',
    emptyOutDir: false, // Don't clear the main build output
    minify: 'esbuild',
    sourcemap: false,

    lib: {
      entry: resolve(__dirname, 'src/content/index.tsx'),
      name: 'AinReplyContent',
      fileName: () => 'content.js',
      formats: ['iife'],
    },

    rollupOptions: {
      // No external dependencies — everything gets inlined into content.js
      external: [],
      output: {
        inlineDynamicImports: true,
        // Ensure a single self-contained file
        manualChunks: undefined,
      },
    },
  },

  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
});
