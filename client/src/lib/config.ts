// client/src/lib/config.ts — ¿a qué servidor le habla el frontend?
// En local: Vite (npm run dev) reenvía /api a Express con su "proxy", y en producción
// local Express sirve la app ya compilada → basta con '/api'.
// En Vercel: la API vive en Railway → se define VITE_API_URL al compilar.
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';

// Ubicación del plantel [latitud, longitud]: centro de los mapas y pin de la escuela.
// Debe coincidir con 'Puerta principal' en src/db/init.js
export const PLANTEL: [number, number] = [25.78781491610922, -100.32952964247849];
