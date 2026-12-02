// client/src/paginas/Inicio.tsx — pantalla principal: botón de alerta y menú
import { Link } from 'react-router-dom';
import { cerrarSesion, leerUsuario } from '../lib/sesion';
import { Encabezado } from '../componentes/Encabezado';
import { BotonAlerta } from '../componentes/BotonAlerta';

export function Inicio() {
  const usuario = leerUsuario()!;      // RutaPrivada ya garantizó que hay sesión

  return (
    <>
      <Encabezado titulo={`Hola, ${usuario.nombre}`}>
        <button className="secundario" style={{ width: 'auto' }} onClick={cerrarSesion}>Salir</button>
      </Encabezado>
      <main>
        <BotonAlerta />
        <nav className="menu">
          <Link to="/reportar">Reportar incidente</Link>
          <Link to="/mapa">Mapa de zonas</Link>
          <Link to="/grupos">Caminemos juntos</Link>
          <Link to="/perfil">Mis contactos</Link>
          {/* Solo mostramos el enlace; la protección real es soloRol('moderador') en el servidor */}
          {usuario.rol === 'moderador' && <Link to="/moderador">Panel del moderador</Link>}
        </nav>
      </main>
    </>
  );
}
