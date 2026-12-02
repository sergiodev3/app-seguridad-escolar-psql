// client/src/lib/sesion.ts — guardar y leer la sesión en el navegador
import type { Sesion, UsuarioSesion } from './tipos';

export const leerToken = (): string | null => localStorage.getItem('token');

export const leerUsuario = (): UsuarioSesion | null =>
  JSON.parse(localStorage.getItem('usuario') ?? 'null');

export function guardarSesion({ token, usuario }: Sesion): void {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function cerrarSesion(): void {
  localStorage.clear();
  location.href = '/';           // recarga completa: no queda ningún dato en memoria
}
