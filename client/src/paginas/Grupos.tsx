// client/src/paginas/Grupos.tsx — Módulo 3: grupos para caminar juntos
import { useEffect, useState, type FormEvent } from 'react';
import { api, textoDeError } from '../lib/api';
import { leerUsuario } from '../lib/sesion';
import type { Grupo, PuntoEncuentro } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';

export function Grupos() {
  const usuario = leerUsuario()!;
  const [puntos, setPuntos] = useState<PuntoEncuentro[]>([]);
  const [grupos, setGrupos] = useState<Grupo[] | null>(null);    // null = cargando
  const { mensaje, mostrar } = useMensaje();

  const cargarGrupos = () => api<Grupo[]>('/grupos').then(setGrupos);

  useEffect(() => {
    // RN-13: el punto se elige de la lista del moderador, nunca se escribe un domicilio
    api<PuntoEncuentro[]>('/puntos').then(setPuntos);
    cargarGrupos();
  }, []);

  async function unirse(id: number) {
    try {
      const { mensaje: texto } = await api<{ mensaje: string }>(`/grupos/${id}/unirse`, { metodo: 'POST' });
      mostrar(texto);
    } catch (error) {
      mostrar(textoDeError(error), true);       // por ejemplo: alguien ocupó el último lugar
    }
    cargarGrupos();
  }

  async function salir(id: number) {
    try {
      await api(`/grupos/${id}/unirse`, { metodo: 'DELETE' });
      mostrar('Saliste del grupo');
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
    cargarGrupos();
  }

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    try {
      await api('/grupos', {
        metodo: 'POST',
        // FormData siempre entrega texto: el servidor espera números enteros
        datos: { ...datos, puntoId: Number(datos.puntoId), cupo: Number(datos.cupo) }
      });
      form.reset();
      mostrar('Grupo creado. Ya eres su primer integrante.');
      cargarGrupos();
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  return (
    <>
      <Encabezado titulo="Caminemos juntos" />
      <main>
        <p>Grupos de hoy para llegar o salir acompañados. Solo se muestra nombre y grupo de cada integrante.</p>
        <Mensaje mensaje={mensaje} />
        <div>
          {grupos === null && 'Cargando...'}
          {grupos?.length === 0 && 'Todavía no hay grupos hoy. ¡Crea el primero!'}
          {grupos?.map((g) => {
            const soyIntegrante = g.miembros.some((m) => m.id === usuario.id);
            const lleno = g.integrantes >= g.cupo;
            return (
              <div className="tarjeta" key={g.id}>
                <h3>{g.ruta} · {g.franja}</h3>
                <p>Punto: {g.punto} · {g.integrantes}/{g.cupo} integrantes</p>
                <p>{g.miembros.map((m) => `${m.nombre} (${m.grupo_escolar})`).join(', ')}</p>
                {soyIntegrante
                  ? <button type="button" className="secundario" onClick={() => salir(g.id)}>Salir del grupo</button>
                  : lleno
                    ? <p>Grupo lleno</p>
                    : <button type="button" onClick={() => unirse(g.id)}>Unirme</button>}
              </div>
            );
          })}
        </div>

        <h2>Crear un grupo</h2>
        <form onSubmit={crear}>
          <label htmlFor="puntoId">Punto de encuentro</label>
          <select id="puntoId" name="puntoId" required>
            <option value="">Elige un punto</option>
            {puntos.map((p) => (
              <option key={p.id} value={p.id}>{`${p.nombre} — ${p.descripcion ?? ''}`}</option>
            ))}
          </select>
          <label htmlFor="ruta">Ruta (colonia o calle hacia donde van)</label>
          <input id="ruta" name="ruta" required maxLength={100} />
          <label htmlFor="franja">Horario</label>
          <select id="franja" name="franja" required>
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
          </select>
          <label htmlFor="cupo">Cupo (2 a 10 personas)</label>
          <input id="cupo" name="cupo" type="number" min={2} max={10} defaultValue={4} required />
          <button type="submit">Crear grupo</button>
        </form>
      </main>
    </>
  );
}
