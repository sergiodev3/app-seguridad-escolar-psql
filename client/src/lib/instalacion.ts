// client/src/lib/instalacion.ts — ¿se puede instalar la app y cómo?
// Android (Chrome) avisa con el evento "beforeinstallprompt": lo guardamos para mostrar
// nuestro propio botón "Instalar". iOS (Safari) NO tiene ese evento: solo se instala desde
// Compartir → "Agregar a inicio", así que ahí mostramos instrucciones.
// Este archivo se importa en main.tsx para escuchar el evento antes de que React dibuje nada.

// El evento no viene en los tipos estándar de TypeScript: describimos lo que usamos
interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type FormaDeInstalar = 'instalada' | 'boton' | 'ios' | 'no-disponible';

let eventoGuardado: EventoInstalar | null = null;
let instaladaAhora = false;
const avisar = new Set<() => void>();
const notificar = () => avisar.forEach((fn) => fn());

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();                       // evita el aviso automático: usamos nuestro botón
  eventoGuardado = e as EventoInstalar;
  notificar();
});
window.addEventListener('appinstalled', () => {
  eventoGuardado = null;
  instaladaAhora = true;
  notificar();
});

const abiertaComoApp = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;   // iOS

// iPadOS se presenta como Mac: lo distinguimos porque tiene pantalla táctil
const esIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

export function formaDeInstalar(): FormaDeInstalar {
  if (instaladaAhora || abiertaComoApp()) return 'instalada';
  if (eventoGuardado) return 'boton';
  if (esIOS()) return 'ios';
  return 'no-disponible';
}

// Para useSyncExternalStore: React vuelve a preguntar formaDeInstalar() cuando algo cambia
export function suscribirInstalacion(fn: () => void) {
  avisar.add(fn);
  return () => avisar.delete(fn);
}

// Abre el diálogo nativo de Android. Devuelve true si la persona aceptó.
export async function instalar(): Promise<boolean> {
  if (!eventoGuardado) return false;
  const evento = eventoGuardado;
  eventoGuardado = null;                    // el evento solo se puede usar una vez
  await evento.prompt();
  const { outcome } = await evento.userChoice;
  notificar();
  return outcome === 'accepted';
}
