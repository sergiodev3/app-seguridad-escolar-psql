// client/src/lib/tipos.ts — forma de los datos que devuelve la API (ver docs/openapi.yaml)
export type Rol = 'alumno' | 'moderador';
export type Franja = 'entrada' | 'salida' | 'otra';
export type TipoReporte = 'asalto' | 'agresion' | 'acoso' | 'sospechoso' | 'otro';
export type EstadoReporte = 'aprobado' | 'rechazado';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  rol: Rol;
}

export interface Sesion {
  token: string;
  usuario: UsuarioSesion;
}

export interface Perfil {
  id: number;
  nombre: string;
  matricula: string;
  grupo_escolar: string;
  rol: Rol;
}

export interface Contacto {
  id: number;
  nombre: string;
  telefono: string;
}

export interface Ubicacion {
  lat: number;
  lng: number;
}

export interface ReporteMapa extends Ubicacion {
  id: number;
  tipo: TipoReporte;
  fecha: string;
  franja: Franja;
}

export interface ReportePendiente extends ReporteMapa {
  descripcion: string;
  anonimo: boolean;
  autor?: string;            // RN-07: si es anónimo, el servidor no lo manda
  grupo_escolar?: string;
}

export interface Alerta {
  id: number;
  lat: number | null;
  lng: number | null;
  atendida: boolean;
  creada_en: string;
  nombre: string;
  grupo_escolar: string;
}

export interface PuntoEncuentro extends Ubicacion {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface Miembro {
  id: number;
  nombre: string;
  grupo_escolar: string;
}

export interface Grupo extends Ubicacion {
  id: number;
  ruta: string;
  franja: Franja;
  cupo: number;
  punto: string;
  integrantes: number;
  miembros: Miembro[];
}
