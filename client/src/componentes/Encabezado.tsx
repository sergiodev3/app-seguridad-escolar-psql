// client/src/componentes/Encabezado.tsx — barra superior de cada página
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  titulo: ReactNode;
  enlace?: { a: string; texto: string };     // por defecto: volver a Inicio
  children?: ReactNode;                      // contenido extra a la derecha (ej. botón Salir)
}

export function Encabezado({ titulo, enlace = { a: '/inicio', texto: 'Inicio' }, children }: Props) {
  return (
    <header>
      <h1>{titulo}</h1>
      {children ?? <Link to={enlace.a} style={{ color: '#fff' }}>{enlace.texto}</Link>}
    </header>
  );
}
