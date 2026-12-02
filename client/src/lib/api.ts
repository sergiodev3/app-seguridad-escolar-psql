// client/src/lib/api.ts — TODAS las llamadas al servidor pasan por aquí
import { API_URL } from './config';
import { leerToken, cerrarSesion } from './sesion';

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface OpcionesApi {
  metodo?: Metodo;
  datos?: unknown;
}

// <T> es un "genérico": quien llama dice qué forma tiene la respuesta, ej. api<Contacto[]>('/contactos')
export async function api<T = unknown>(ruta: string, { metodo = 'GET', datos }: OpcionesApi = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = leerToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (datos !== undefined) headers['Content-Type'] = 'application/json';

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers,
    body: datos === undefined ? undefined : JSON.stringify(datos)
  });
  if (respuesta.status === 401 && token) cerrarSesion();     // token vencido → al login
  if (respuesta.status === 204) return null as T;

  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error ?? 'Error inesperado');
  return cuerpo as T;
}

// En un catch, TypeScript no sabe qué se lanzó: esto saca un texto seguro
export const textoDeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Error inesperado';
