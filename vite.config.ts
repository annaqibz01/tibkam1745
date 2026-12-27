import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// @ts-ignore
import { runIncrementalContext, runGenerateTree } from './scripts/generate.js';

function automationPlugin(): Plugin {
  let contextTimer: NodeJS.Timeout | null = null;

  return {
    name: 'vite-plugin-automation',
    buildStart() {
      // Jalankan keduanya saat pertama kali Vite boot up
      try {
        runGenerateTree();
        runIncrementalContext();
      } catch (err) {
        console.warn('⚠️ [Automation Initial Error]:', err);
      }
    },
    handleHotUpdate({ file, server }) {
      const normalized = file.replace(/\\/g, '/');

      // Abaikan file internal agar tidak looping
      if (
        normalized.includes('/contexts/') ||
        normalized.includes('directory_tree.txt') ||
        normalized.includes('directory-tree.txt') ||
        normalized.includes('node_modules') ||
        normalized.endsWith('.cache.json')
      ) {
        return;
      }

      // Debounce context generator (300ms)
      if (contextTimer) clearTimeout(contextTimer);
      contextTimer = setTimeout(() => {
        try {
          runIncrementalContext();
        } catch (err) {
          console.warn('⚠️ [Context Gen HMR Error]:', err);
        }
      }, 300);
    },
    // Pantau penambahan & penghapusan file/folder dari disk untuk update tree
    configureServer(server) {
      const updateTreeOnFsChange = (filePath: string) => {
        const normalized = filePath.replace(/\\/g, '/');
        if (
          normalized.includes('/contexts/') ||
          normalized.includes('directory_tree.txt') ||
          normalized.includes('directory-tree.txt') ||
          normalized.includes('node_modules') ||
          normalized.includes('.git')
        ) {
          return;
        }
        runGenerateTree();
      };

      server.watcher.on('add', updateTreeOnFsChange);
      server.watcher.on('unlink', updateTreeOnFsChange);
      server.watcher.on('addDir', updateTreeOnFsChange);
      server.watcher.on('unlinkDir', updateTreeOnFsChange);
    },
  };
}

export default defineConfig(() => {
  const isTauri = Object.keys(process.env).some((key) => key.startsWith('TAURI_'));

  return {
    plugins: [react(), automationPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      outDir: isTauri
        ? path.resolve(__dirname, './dist')
        : path.resolve(__dirname, './pb_public'),
      emptyOutDir: true,
      chunkWarningLimit: 1600,
    },
    server: {
      port: 5173,
      strictPort: true,
      watch: {
        // Abaikan file output dari watcher Vite agar browser tidak reload
        ignored: ['**/src-tauri/**', '**/contexts/**', '**/directory_tree.txt', '**/directory-tree.txt'],
      },
    },
  };
});