import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Относительные пути: сборка работает и на localhost, и по адресу github.io/FirstPass/.
  base: './',
  // В воркере есть динамические импорты (sucrase, react-dom/server), формат iife их не поддерживает.
  worker: { format: 'es' },
  optimizeDeps: { include: ['sql.js', 'sucrase', 'react-dom/server'] },
});
