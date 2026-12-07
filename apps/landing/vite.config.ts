import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@agrochord/design-tokens': path.resolve(
        currentDir,
        '../../packages/design-tokens/src/index.ts',
      ),
    },
  },
});
