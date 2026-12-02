// client/src/paginas/Moderador.tsx — Panel del moderador: alertas, reportes y configuración
import { useEffect, useState, type FormEvent } from 'react';
import { CircleMarker, Popup } from 'react-leaflet';
import { api, textoDeError } from '../lib/api';
import type { Alerta, EstadoReporte, ReportePendiente } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';
import { MapaBase } from '../componentes/MapaBase';

const hora = (fecha: string) => new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

export function Moderador() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [reportes, setReportes] = useState<ReportePendiente[]>([]);
  const [telefono, setTelefono] = useState('');
  const { mensaje, mostrar } = useMensaje();

  const cargarAlertas = () => api<Alerta[]>('/alertas').then(setAlertas);
  const cargarReportes = () => api<ReportePendiente[]>('/reportes/pendientes').then(setReportes);

  useEffect(() => {
    cargarAlertas();
    cargarReportes();
    api<{ telefono: string }>('/config/policia').then((r) => setTelefono(r.telefono));
    const intervalo = setInterval(cargarAlertas, 30000);   // revisa alertas nuevas cada 30 segundos
    return () => clearInterval(intervalo);                 // al salir de la página se detiene
  }, []);

  // ---------- Alertas (Módulo 2) ----------
  async function atender(id: number) {
    try {
      await api(`/alertas/${id}`, { metodo: 'PATCH' });
      cargarAlertas();
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  // ---------- Reportes pendientes (Módulo 1) ----------
  async function moderar(id: number, estado: EstadoReporte) {
    try {
      await api(`/reportes/${id}`, { metodo: 'PATCH', datos: { estado } });
      mostrar(`Reporte ${estado}`);
      cargarReportes();
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  // ---------- Teléfono de la policía (RN-09) ----------
  async function guardarTelefono(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      await api('/config/policia', { metodo: 'PUT', datos: { telefono } });
      mostrar('Teléfono actualizado');
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  const conUbicacion = (a: Alerta) => a.lat !== null && a.lng !== null;

  return (
    <>
      <Encabezado titulo="Panel del moderador" />
      <main>
        <Mensaje mensaje={mensaje} />

        <h2>Alertas de hoy</h2>
        <MapaBase zoom={15} style={{ height: '40vh' }}>
          {alertas.filter(conUbicacion).map((a) => (
            <CircleMarker
              key={a.id}
              center={[Number(a.lat), Number(a.lng)]}
              radius={10}
              pathOptions={{ color: a.atendida ? '#546e7a' : '#c62828' }}
            >
              <Popup>{hora(a.creada_en)} · {a.atendida ? 'atendida' : 'sin atender'}</Popup>
            </CircleMarker>
          ))}
        </MapaBase>
        <div>
          {alertas.length === 0 && 'Sin alertas hoy.'}
          {alertas.map((a) => (
            <div className="tarjeta" key={a.id}>
              <h3>{hora(a.creada_en)} · {a.nombre} ({a.grupo_escolar})</h3>
              <p>{a.atendida ? 'Atendida' : 'SIN ATENDER'} · {conUbicacion(a) ? 'con ubicación' : 'sin ubicación'}</p>
              {!a.atendida && <button type="button" onClick={() => atender(a.id)}>Marcar como atendida</button>}
            </div>
          ))}
        </div>

        <h2>Reportes pendientes</h2>
        <div>
          {reportes.length === 0 && 'No hay reportes por revisar.'}
          {reportes.map((r) => (
            <div className="tarjeta" key={r.id}>
              <h3>{r.tipo} · {String(r.fecha).slice(0, 10)} · {r.franja}</h3>
              <p>{r.descripcion}</p>
              {/* RN-07: si es anónimo, el servidor ni siquiera manda el autor */}
              <p>Autor: {r.anonimo ? 'Anónimo' : `${r.autor} (${r.grupo_escolar})`}</p>
              <button type="button" onClick={() => moderar(r.id, 'aprobado')}>Aprobar</button>
              <button type="button" className="secundario" onClick={() => moderar(r.id, 'rechazado')}>Rechazar</button>
            </div>
          ))}
        </div>

        <h2>Teléfono de la policía municipal</h2>
        <form onSubmit={guardarTelefono}>
          <label htmlFor="telefono">Número que marca el botón de alerta (10 dígitos)</label>
          <input
            id="telefono" name="telefono" type="tel" inputMode="numeric" pattern="\d{10}" maxLength={10} required
            value={telefono} onChange={(e) => setTelefono(e.target.value)}
          />
          <button type="submit">Guardar</button>
        </form>
      </main>
    </>
  );
}
