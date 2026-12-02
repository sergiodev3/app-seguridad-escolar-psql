// client/pwa-assets.config.ts — genera los íconos de la PWA a partir de public/logo.svg
// Uso: npm run iconos  (los PNG quedan en public/ y se suben al repositorio)
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// logo.svg ya es un cuadrado a sangre con el escudo dentro de la "zona segura" de Android
// (círculo central del 80%), así que ningún ícono necesita margen extra: Android lo recorta
// con su forma (maskable) e iOS solo le redondea las esquinas.
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0 },
    apple: { ...minimal2023Preset.apple, padding: 0 }
  },
  images: ['public/logo.svg']
});
