import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Colores de la marca (los mismos de estilos.css y del ícono)
const AZUL_MARCA = '#16225a';
const FONDO_APP = '#f4f6fa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA: permite instalar la app en el celular (Android: Chrome → Instalar; iOS: Safari → Agregar a inicio)
    VitePWA({
      registerType: 'autoUpdate',          // si hay versión nueva, se actualiza sola al volver a abrir
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        name: 'Seguridad Escolar',
        short_name: 'Seguridad',           // el nombre que aparece bajo el ícono
        description: 'Reporta incidentes, pide ayuda y camina acompañado a la escuela.',
        lang: 'es-MX',
        start_url: '/inicio',              // al abrirla: inicio (sin sesión, RutaPrivada manda al login)
        scope: '/',
        display: 'standalone',             // sin barra del navegador: se ve como app
        orientation: 'portrait',
        theme_color: AZUL_MARCA,
        background_color: FONDO_APP,
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Se guardan en caché solo los archivos de la app (JS, CSS, fuentes, íconos) para abrir rápido.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Cualquier pantalla (/mapa, /grupos...) abre index.html y React Router decide...
        navigateFallback: '/index.html',
        // ...EXCEPTO la API y su documentación: esas siempre van al servidor.
        // Los datos (reportes, alertas, sesión) NUNCA se guardan en caché: deben estar al día.
        navigateFallbackDenylist: [/^\/api/, /^\/api-docs/]
      }
    })
  ],
  resolve: {
    // '@/...' apunta a client/src (debe coincidir con "paths" de tsconfig)
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    // En desarrollo, Vite (puerto 5173) reenvía /api a Express (puerto 3000):
    // para el navegador es el mismo origen, así que no hace falta CORS
    proxy: { '/api': 'http://localhost:3000' }
  }
});
