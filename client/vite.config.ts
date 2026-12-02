import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, Vite (puerto 5173) reenvía /api a Express (puerto 3000):
    // para el navegador es el mismo origen, así que no hace falta CORS
    proxy: { '/api': 'http://localhost:3000' }
  }
});
