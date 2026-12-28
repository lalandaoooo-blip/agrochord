import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const defaultBackendOrigin =
  process.env.VITE_API_ORIGIN?.trim() || 'http://localhost:4005';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '~': path.resolve(currentDir, './src'),
      '@agrochord/types': path.resolve(
        currentDir,
        '../../packages/types/src/index.ts',
      ),
      '@agrochord/api-client': path.resolve(
        currentDir,
        '../../packages/api-client/src/index.ts',
      ),
      '@agrochord/design-tokens': path.resolve(
        currentDir,
        '../../packages/design-tokens/src/index.ts',
      ),
      '@agrochord/validators': path.resolve(
        currentDir,
        '../../packages/validators/src/index.ts',
      ),
    },
  },
  server: {
    port: 3005,
    strictPort: true,
    proxy: {
      '/api': {
        target: defaultBackendOrigin,
        changeOrigin: true,
        secure: true,
      },
      '/uploads': {
        target: defaultBackendOrigin,
        changeOrigin: true,
        secure: true,
      },
    },
  },
  preview: {
    port: 4176,
    strictPort: true,
  },
});
