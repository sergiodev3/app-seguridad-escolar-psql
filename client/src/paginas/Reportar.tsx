// client/src/paginas/Reportar.tsx — Módulo 1: formulario de reporte
import { useEffect, useState, type FormEvent } from 'react';
import { Marker, useMap, useMapEvents } from 'react-leaflet';
import { api, textoDeError } from '../lib/api';
import type { Ubicacion } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { Mensaje } from '../componentes/Mensaje';
import { useMensaje } from '../componentes/useMensaje';
import { MapaBase } from '../componentes/MapaBase';

// Opción 1: tocar el mapa. Este componente no dibuja nada, solo escucha clics del mapa
function AlTocarMapa({ alTocar }: { alTocar: (u: Ubicacion) => void }) {
  useMapEvents({ click: (e) => alTocar({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

// Centra el mapa cada vez que cambia la ubicación marcada
function CentrarEn({ ubicacion }: { ubicacion: Ubicacion | null }) {
  const mapa = useMap();
  useEffect(() => {
    if (ubicacion) mapa.setView([ubicacion.lat, ubicacion.lng], 17);
  }, [mapa, ubicacion]);
  return null;
}

export function Reportar() {
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const { mensaje, mostrar } = useMensaje();

  function usarGps() {   // Opción 2: GPS
    navigator.geolocation.getCurrentPosition(
      (pos) => setUbicacion({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('No se pudo obtener tu ubicación. Toca el mapa para marcarla.')
    );
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!ubicacion) return mostrar('Marca en el mapa dónde ocurrió', true);
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    try {
      await api('/reportes', {
        metodo: 'POST',
        datos: { ...datos, anonimo: datos.anonimo === 'on', ...ubicacion }
      });
      form.reset();
      mostrar('Gracias. Tu reporte será revisado por un moderador antes de aparecer en el mapa.');
    } catch (error) {
      mostrar(textoDeError(error), true);
    }
  }

  return (
    <>
      <Encabezado titulo="Reportar incidente" />
      <main>
        <form onSubmit={enviar}>
          <label htmlFor="tipo">¿Qué pasó?</label>
          <select id="tipo" name="tipo" required>
            <option value="">Elige una opción</option>
            <option value="asalto">Asalto</option>
            <option value="agresion">Agresión</option>
            <option value="acoso">Acoso</option>
            <option value="sospechoso">Persona sospechosa</option>
            <option value="otro">Otro</option>
          </select>
          <label htmlFor="descripcion">Describe brevemente (sin nombres de personas)</label>
          <textarea id="descripcion" name="descripcion" rows={3} required></textarea>
          <label htmlFor="fecha">Fecha</label>
          <input id="fecha" name="fecha" type="date" required />
          <label htmlFor="franja">Horario</label>
          <select id="franja" name="franja" required>
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
            <option value="otra">Otro horario</option>
          </select>
          <label>¿Dónde fue? Toca el mapa o usa tu ubicación</label>
          <button className="secundario" type="button" onClick={usarGps}>Usar mi ubicación</button>
          <MapaBase zoom={16} style={{ height: '40vh' }}>
            <AlTocarMapa alTocar={setUbicacion} />
            <CentrarEn ubicacion={ubicacion} />
            {ubicacion && <Marker position={[ubicacion.lat, ubicacion.lng]} />}
          </MapaBase>
          <label><input name="anonimo" type="checkbox" style={{ width: 'auto' }} /> Enviar de forma anónima</label>
          <button type="submit">Enviar reporte</button>
          <Mensaje mensaje={mensaje} />
        </form>
      </main>
    </>
  );
}
