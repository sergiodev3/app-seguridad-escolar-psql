// client/src/lib/formato.ts — textos y colores que se repiten en varias pantallas
import type { Franja, TipoReporte } from './tipos';

export const TIPOS: Record<TipoReporte, { etiqueta: string; color: string }> = {
  asalto: { etiqueta: 'Asalto', color: '#c62828' },
  agresion: { etiqueta: 'Agresión', color: '#ef6c00' },
  acoso: { etiqueta: 'Acoso', color: '#6a1b9a' },
  sospechoso: { etiqueta: 'Persona sospechosa', color: '#1565c0' },
  otro: { etiqueta: 'Otro', color: '#546e7a' }
};

export const FRANJAS: Record<Franja, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  otra: 'Otro horario'
};

export const hora = (fecha: string) =>
  new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

// "Ana María López" → "AL"
export const iniciales = (nombre: string) =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');

export function saludo(fecha = new Date()) {
  const h = fecha.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

// Fecha de hoy en formato del <input type="date"> (AAAA-MM-DD), en hora local
export function hoyIso() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
