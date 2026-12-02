// client/src/paginas/Mapa.tsx — Módulo 1: mapa de zonas de riesgo
import { useEffect, useState } from 'react';
import { Circle, Marker, Popup } from 'react-leaflet';
import { Map as IconoMapa } from 'lucide-react';
import { api } from '@/lib/api';
import { PLANTEL } from '@/lib/config';
import { pinPlantel } from '@/lib/marcadores';
import { FRANJAS, TIPOS } from '@/lib/formato';
import type { ReporteMapa } from '@/lib/tipos';
import { EncabezadoPagina } from '@/componentes/EncabezadoPagina';
import { MapaBase } from '@/componentes/MapaBase';
import { OpcionesChip } from '@/componentes/OpcionesChip';
import { Badge } from '@/componentes/ui/badge';
import { Card, CardContent } from '@/componentes/ui/card';

const FILTRO_TIPO = [{ valor: '', etiqueta: 'Todos' }, ...Object.entries(TIPOS).map(([valor, t]) => ({ valor, etiqueta: t.etiqueta, color: t.color }))];
const FILTRO_FRANJA = [{ valor: '', etiqueta: 'Todo horario' }, ...Object.entries(FRANJAS).map(([valor, etiqueta]) => ({ valor, etiqueta }))];

export function Mapa() {
  const [tipo, setTipo] = useState('');
  const [franja, setFranja] = useState('');
  const [reportes, setReportes] = useState<ReporteMapa[] | null>(null);

  // Cada vez que cambia un filtro, React vuelve a ejecutar este efecto y pide las zonas
  useEffect(() => {
    const parametros = new URLSearchParams({ tipo, franja }).toString();
    api<ReporteMapa[]>(`/reportes?${parametros}`).then(setReportes);
  }, [tipo, franja]);

  return (
    <>
      <EncabezadoPagina
        titulo="Mapa de zonas"
        descripcion="Zonas aproximadas (100 m) de incidentes aprobados por un moderador."
        icono={IconoMapa}
      >
        <Badge variant="secondary" className="h-7 px-3 text-sm font-semibold">
          {reportes === null ? 'Cargando…' : `${reportes.length} ${reportes.length === 1 ? 'zona' : 'zonas'}`}
        </Badge>
      </EncabezadoPagina>

      <Card className="mb-4">
        <CardContent className="grid gap-3">
          <OpcionesChip nombre="filtro-tipo" opciones={FILTRO_TIPO} valor={tipo} alCambiar={setTipo} etiquetaAccesible="Filtrar por tipo" />
          <OpcionesChip nombre="filtro-franja" opciones={FILTRO_FRANJA} valor={franja} alCambiar={setFranja} etiquetaAccesible="Filtrar por horario" />
        </CardContent>
      </Card>

      <MapaBase zoom={16} className="h-[60svh]">
        <Marker position={PLANTEL} icon={pinPlantel} title="Plantel" alt="Plantel"><Popup>Plantel</Popup></Marker>
        {reportes?.map((r) => (
          <Circle
            key={r.id}
            center={[Number(r.lat), Number(r.lng)]}
            radius={100}
            pathOptions={{ color: TIPOS[r.tipo].color, fillOpacity: 0.25 }}
          >
            <Popup><b>{TIPOS[r.tipo].etiqueta}</b><br />{String(r.fecha).slice(0, 10)} · {FRANJAS[r.franja]}</Popup>
          </Circle>
        ))}
      </MapaBase>
    </>
  );
}
