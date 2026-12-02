// client/src/paginas/Login.tsx — iniciar sesión
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, textoDeError } from '../lib/api';
import { guardarSesion } from '../lib/sesion';
import type { Sesion } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';

export function Login() {
  const navegar = useNavigate();
  const { mensaje, mostrar } = useMensaje();

  async function entrar(evento: FormEvent<HTMLFormElement>) {   // Observer: React nos avisa del submit
    evento.preventDefault();                                     // evita que la página se recargue
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    try {
      guardarSesion(await api<Sesion>('/auth/login', { metodo: 'POST', datos }));
      navegar('/inicio');
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  return (
    <>
      <Encabezado titulo="Seguridad Escolar"><span /></Encabezado>
      <main>
        <h2>Iniciar sesión</h2>
        <form onSubmit={entrar}>
          <label htmlFor="matricula">Matrícula</label>
          <input id="matricula" name="matricula" required />
          <label htmlFor="password">Contraseña</label>
          <input id="password" name="password" type="password" required minLength={8} />
          <button type="submit">Entrar</button>
          <Mensaje mensaje={mensaje} />
        </form>
        <p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </main>
    </>
  );
}
