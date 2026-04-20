import { defineConfig } from 'vite';
import { resolve } from 'path';

// マルチページ対応: src/examples/ 以下の index.html を自動検出
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        'nft-viewer': resolve(__dirname, 'src/examples/nft-viewer/index.html'),
        'stat-battle': resolve(__dirname, 'src/examples/stat-battle/index.html'),
      },
    },
  },
});
