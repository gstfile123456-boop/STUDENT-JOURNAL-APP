import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Fix: Use fileURLToPath with import.meta.url instead of __dirname for ESM compatibility
      '@': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
});
