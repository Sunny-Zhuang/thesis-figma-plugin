import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';

// Figma plugin has two entry points:
//  - main: runs in the plugin sandbox (no DOM). Must be a single IIFE file at dist/main.js
//  - ui: runs in an iframe. Must be a single self-contained HTML at dist/ui.html
//
// We pick which one to build via the BUILD_TARGET env var. `npm run build` runs both in sequence.
const target = process.env.BUILD_TARGET ?? 'ui';

const alias = {
  '@shared': path.resolve(__dirname, 'src/shared'),
  '@ui': path.resolve(__dirname, 'src/ui'),
  '@main': path.resolve(__dirname, 'src/main'),
};

export default defineConfig(() => {
  if (target === 'main') {
    return {
      resolve: { alias },
      build: {
        emptyOutDir: false,
        outDir: 'dist',
        target: 'es2017',
        lib: {
          entry: path.resolve(__dirname, 'src/main/index.ts'),
          formats: ['iife'],
          name: 'plugin',
          fileName: () => 'main.js',
        },
        rollupOptions: {
          output: { extend: true },
        },
      },
    };
  }

  return {
    resolve: { alias },
    plugins: [react(), viteSingleFile()],
    root: path.resolve(__dirname, 'src/ui'),
    build: {
      emptyOutDir: false,
      outDir: path.resolve(__dirname, 'dist'),
      target: 'es2017',
      cssCodeSplit: false,
      assetsInlineLimit: 100000000,
      rollupOptions: {
        input: path.resolve(__dirname, 'src/ui/index.html'),
        output: {
          inlineDynamicImports: true,
          entryFileNames: 'ui.js',
          assetFileNames: 'ui.[ext]',
        },
      },
    },
  };
});
