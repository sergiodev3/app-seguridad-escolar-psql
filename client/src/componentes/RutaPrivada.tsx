// client/src/componentes/RutaPrivada.tsx — envuelve las páginas que requieren sesión
// OJO: esto solo oculta pantallas. La protección REAL es la del servidor (JWT + soloRol).
import { Navigate, Outlet } from 'react-router-dom';
import { leerToken, leerUsuario } from '../lib/sesion';
import type { Rol } from '../lib/tipos';

export function RutaPrivada({ rol }: { rol?: Rol }) {
  const usuario = leerUsuario();
  if (!leerToken() || !usuario) return <Navigate to="/" replace />;
  if (rol && usuario.rol !== rol) return <Navigate to="/inicio" replace />;
  return <Outlet />;            // aquí se dibuja la página hija
}
