import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/catalogo-react/' : '/',
  build: {
    outDir: '../wwwroot/catalogo-react',
    emptyOutDir: true,
  },
  server: {
    watch: process.env.DOCKER_DEV ? { usePolling: true, interval: 300 } : undefined,
    proxy: {
      '/api': process.env.API_URL || 'http://localhost:5168',
    },
  },
}));
