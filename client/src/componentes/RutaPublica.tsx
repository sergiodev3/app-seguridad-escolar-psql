// client/src/componentes/RutaPublica.tsx — envuelve Login y Registro
// Si ya hay sesión, manda a /inicio: así "Atrás" en el navegador no muestra el login a alguien que ya entró.
import { Navigate, Outlet } from 'react-router-dom';
import { leerToken, leerUsuario } from '../lib/sesion';

export function RutaPublica() {
  if (leerToken() && leerUsuario()) return <Navigate to="/inicio" replace />;
  return <Outlet />;
}
