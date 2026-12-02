// client/src/paginas/Perfil.tsx — Base: datos del usuario y contactos de confianza (máx. 2)
import { useEffect, useState, type FormEvent } from 'react';
import { api, textoDeError } from '../lib/api';
import type { Contacto, Perfil as DatosPerfil } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';

const MAX_CONTACTOS = 2;

export function Perfil() {
  const [yo, setYo] = useState<DatosPerfil | null>(null);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const { mensaje, mostrar } = useMensaje();

  const cargarContactos = () => api<Contacto[]>('/contactos').then(setContactos);

  useEffect(() => {
    api<DatosPerfil>('/auth/yo').then(setYo);
    cargarContactos();
  }, []);

  async function eliminar(id: number) {
    if (!confirm('¿Eliminar este contacto?')) return;
    try {
      await api(`/contactos/${id}`, { metodo: 'DELETE' });
      mostrar('Contacto eliminado');
      cargarContactos();
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  async function agregar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    try {
      await api('/contactos', { metodo: 'POST', datos });
      form.reset();
      mostrar('Contacto agregado');
      cargarContactos();
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  return (
    <>
      <Encabezado titulo="Mi perfil" />
      <main>
        {/* React escapa el texto: un nombre con "<script>" se muestra como texto y no se ejecuta */}
        <section className="tarjeta">
          {yo ? `${yo.nombre} · Matrícula ${yo.matricula} · Grupo ${yo.grupo_escolar}` : 'Cargando...'}
        </section>

        <h2>Contactos de confianza</h2>
        <p>Puedes registrar hasta 2. Se usan para avisarles por WhatsApp en una emergencia.</p>
        <div>
          {contactos.length === 0 && 'Aún no tienes contactos.'}
          {contactos.map((c) => (
            <div className="tarjeta" key={c.id}>
              <p>{c.nombre} · {c.telefono}</p>
              <button className="secundario" onClick={() => eliminar(c.id)}>Eliminar</button>
            </div>
          ))}
        </div>

        {contactos.length < MAX_CONTACTOS && (     // RN: máximo 2
          <form onSubmit={agregar}>
            <label htmlFor="nombre">Nombre del contacto</label>
            <input id="nombre" name="nombre" required />
            <label htmlFor="telefono">Teléfono (10 dígitos)</label>
            <input id="telefono" name="telefono" type="tel" inputMode="numeric" pattern="\d{10}" maxLength={10} required />
            <button type="submit">Agregar contacto</button>
          </form>
        )}
        <Mensaje mensaje={mensaje} />
      </main>
    </>
  );
}
