// client/src/lib/ubicacion.ts — GPS del celular
import type { Ubicacion } from './tipos';

// Pide la ubicación, pero no espera más de 4 s: en una emergencia no se puede esperar
export function obtenerUbicacion(): Promise<Ubicacion | null> {
  return new Promise((resolver) => {
    if (!navigator.geolocation) return resolver(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolver({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolver(null),                       // sin permiso → seguimos sin ubicación
      { enableHighAccuracy: true, timeout: 4000 }
    );
  });
}
