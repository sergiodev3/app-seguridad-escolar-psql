// client/src/lib/marcadores.ts — pines del mapa dibujados con SVG (sin imágenes PNG).
// Por qué: el ícono por defecto de Leaflet arma su URL pegando una ruta que "adivina" desde su CSS;
// con Vite en desarrollo esa ruta queda duplicada y la imagen no carga. Un divIcon es HTML puro:
// no depende de archivos, se ve nítido en cualquier pantalla y usa los colores de la app.
import L from 'leaflet';

// Contorno de pin (gota) en una caja de 40×48; la punta queda abajo al centro
const GOTA = 'M20 47c-1.2 0-2.2-.6-2.9-1.6C11.6 37.3 3 28.6 3 19.5 3 9.8 10.6 2 20 2s17 7.8 17 17.5c0 9.1-8.6 17.8-14.1 25.9-.7 1-1.7 1.6-2.9 1.6Z';

// Íconos interiores (trazos de lucide, escalados a 16 px y centrados en el pin)
const ALERTA = '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>';
const ESCUELA = '<path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 3.4 1.7A1 1 0 0 1 22 12.6V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.4a1 1 0 0 1 .6-.9L6 10"/><path d="M18 5v17"/><path d="m4 6 7.1-3.6a2 2 0 0 1 1.8 0L20 6"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>';

function pin(color: string, icono: string, clase = '') {
  return L.divIcon({
    className: `pin-mapa ${clase}`,          // reemplaza la clase por defecto (que pinta un cuadro blanco)
    html: `
      <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true">
        <path d="${GOTA}" fill="${color}" stroke="white" stroke-width="2.5"/>
        <g transform="translate(12 11.5) scale(.6667)" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icono}</g>
      </svg>`,
    iconSize: [40, 48],
    iconAnchor: [20, 47],                    // la punta del pin es el punto exacto
    popupAnchor: [0, -42]
  });
}

const PERSONAS = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>';

export const pinReporte = pin('#d32f2f', ALERTA, 'pin-reporte');
export const pinPlantel = pin('#1e3a8a', ESCUELA);
// Puntos de encuentro oficiales (RN-13): verde azulado; el elegido cambia a ámbar y "late"
export const pinPunto = pin('#0f766e', PERSONAS, 'pin-punto');
export const pinPuntoElegido = pin('#d97706', PERSONAS, 'pin-punto pin-elegido');
