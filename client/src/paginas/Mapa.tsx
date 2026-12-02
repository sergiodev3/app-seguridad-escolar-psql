// client/src/paginas/Mapa.tsx — Módulo 1: mapa de zonas de riesgo
import { useEffect, useState } from 'react';
import { Circle, Marker, Popup } from 'react-leaflet';
import { api } from '../lib/api';
import type { ReporteMapa, TipoReporte } from '../lib/tipos';
import { Encabezado } from '../componentes/Encabezado';
import { MapaBase } from '../componentes/MapaBase';
import { PLANTEL } from '../lib/config';

const COLORES: Record<TipoReporte, string> = {
  asalto: '#c62828', agresion: '#ef6c00', acoso: '#6a1b9a', sospechoso: '#1565c0', otro: '#546e7a'
};

export function Mapa() {
  const [tipo, setTipo] = useState('');
  const [franja, setFranja] = useState('');
  const [reportes, setReportes] = useState<ReporteMapa[]>([]);

  // Cada vez que cambia un filtro, React vuelve a ejecutar este efecto y pide las zonas
  useEffect(() => {
    const parametros = new URLSearchParams({ tipo, franja }).toString();
    api<ReporteMapa[]>(`/reportes?${parametros}`).then(setReportes);
  }, [tipo, franja]);

  return (
    <>
      <Encabezado titulo="Mapa de zonas de riesgo" />
      <main>
        <form style={{ flexDirection: 'row' }}>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos los tipos</option>
            <option value="asalto">Asalto</option>
            <option value="agresion">Agresión</option>
            <option value="acoso">Acoso</option>
            <option value="sospechoso">Persona sospechosa</option>
            <option value="otro">Otro</option>
          </select>
          <select value={franja} onChange={(e) => setFranja(e.target.value)}>
            <option value="">Todo horario</option>
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
            <option value="otra">Otra</option>
          </select>
        </form>
        <MapaBase zoom={16}>
          <Marker position={PLANTEL}><Popup>Plantel</Popup></Marker>
          {reportes.map((r) => (
            <Circle
              key={r.id}
              center={[Number(r.lat), Number(r.lng)]}
              radius={100}
              pathOptions={{ color: COLORES[r.tipo], fillOpacity: 0.25 }}
            >
              <Popup><b>{r.tipo}</b><br />{r.fecha} · {r.franja}</Popup>
            </Circle>
          ))}
        </MapaBase>
      </main>
    </>
  );
}
