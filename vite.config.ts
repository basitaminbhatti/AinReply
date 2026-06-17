import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'fs';

/**
 * Main Vite config — builds background service worker, popup, and options page.
 * The content script is built separately via vite.content.config.ts
 * because it requires IIFE format (no ES module imports allowed in content scripts).
 */
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-extension-files',
      closeBundle() {
        const dist = resolve(__dirname, 'dist');

        // 1. Copy manifest.json
        copyFileSync(resolve(__dirname, 'manifest.json'), `${dist}/manifest.json`);

        // 2. Copy icons
        const iconDest = `${dist}/icons`;
        if (!existsSync(iconDest)) mkdirSync(iconDest, { recursive: true });
        const iconSrc = resolve(__dirname, 'public/icons');
        ['icon16.png', 'icon48.png', 'icon128.png'].forEach((f) => {
          try { copyFileSync(`${iconSrc}/${f}`, `${iconDest}/${f}`); } catch { /* ok */ }
        });

        // 3. Copy content.css to dist root (referenced by manifest.json)
        try {
          copyFileSync(resolve(__dirname, 'src/content/content.css'), `${dist}/content.css`);
        } catch { /* ok */ }

        // 4. Move HTML files from dist/src/*/index.html to dist/*.html
        const htmlMoves: [string, string][] = [
          [`${dist}/src/popup/index.html`, `${dist}/popup.html`],
          [`${dist}/src/options/index.html`, `${dist}/options.html`],
        ];
        htmlMoves.forEach(([src, dest]) => {
          if (existsSync(src)) {
            let html = readFileSync(src, 'utf8');
            // Fix relative asset paths (../../assets -> assets)
            html = html.replace(/["']\.\.\//g, (m) => m.replace('../', ''));
            html = html.replace(/["']\.\.\//g, (m) => m.replace('../', ''));
            writeFileSync(dest, html);
          }
        });

        console.log('[AinReply] ✅ Extension pages built. Now run: npm run build:content');
      },
    },
  ],

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: 'esbuild',

    rollupOptions: {
      input: {
        // Content script is excluded — built separately as IIFE
        background: resolve(__dirname, 'src/background/index.ts'),
        popup: resolve(__dirname, 'src/popup/index.html'),
        options: resolve(__dirname, 'src/options/index.html'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'background') return 'background.js';
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
        },
      },
    },

    chunkSizeWarningLimit: 2048,
  },

  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
});
