import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  server: {
    port: 3000,
  },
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
  plugins: [tanstackStart(), nitro(), viteReact()],
});
