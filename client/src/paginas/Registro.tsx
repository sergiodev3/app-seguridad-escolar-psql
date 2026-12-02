// client/src/paginas/Registro.tsx — crear cuenta
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, textoDeError } from '../lib/api';
import { guardarSesion } from '../lib/sesion';
import type { Sesion } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';

export function Registro() {
  const navegar = useNavigate();
  const { mensaje, mostrar } = useMensaje();

  async function registrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const { confirmar, ...datos } = Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>;

    // Validación en el cliente: ayuda al usuario, pero la REAL está en el servidor (RN-03)
    if (datos.password.length < 8) return mostrar('La contraseña debe tener al menos 8 caracteres', true);
    if (datos.password !== confirmar) return mostrar('Las contraseñas no coinciden', true);

    try {
      await api('/auth/registro', { metodo: 'POST', datos });
      // Cuenta creada: iniciamos sesión de una vez para no pedir los datos otra vez
      const sesion = await api<Sesion>('/auth/login', {
        metodo: 'POST',
        datos: { matricula: datos.matricula, password: datos.password }
      });
      guardarSesion(sesion);
      navegar('/inicio');
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  return (
    <>
      <Encabezado titulo="Seguridad Escolar" enlace={{ a: '/', texto: 'Iniciar sesión' }} />
      <main>
        <h2>Crear cuenta</h2>
        <form onSubmit={registrar}>
          <label htmlFor="nombre">Nombre completo</label>
          <input id="nombre" name="nombre" required />
          <label htmlFor="matricula">Matrícula</label>
          <input id="matricula" name="matricula" required />
          <label htmlFor="grupoEscolar">Grupo (por ejemplo 3A)</label>
          <input id="grupoEscolar" name="grupoEscolar" required />
          <label htmlFor="password">Contraseña (mínimo 8 caracteres)</label>
          <input id="password" name="password" type="password" required minLength={8} />
          <label htmlFor="confirmar">Confirma tu contraseña</label>
          <input id="confirmar" name="confirmar" type="password" required minLength={8} />
          <label htmlFor="codigo">Código de registro del plantel</label>
          <input id="codigo" name="codigo" required />
          <button type="submit">Crear cuenta</button>
          <Mensaje mensaje={mensaje} />
        </form>
        <p>¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link></p>
      </main>
    </>
  );
}
