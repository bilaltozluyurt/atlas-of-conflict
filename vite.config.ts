import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  // Her derlemeye benzersiz sürüm: veri dosyası adresleri ?v=<sürüm> alır, tarayıcı önbelleği eski veriyi göstermez
  define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  server: { port: 5173 },
});
