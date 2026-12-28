import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/catalogo-react/' : '/',
  build: {
    outDir: '../wwwroot/catalogo-react',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:5168',
    },
  },
}));
