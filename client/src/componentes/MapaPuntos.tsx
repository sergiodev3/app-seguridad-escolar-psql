// client/src/componentes/MapaPuntos.tsx — elegir un punto de encuentro tocando su pin.
// RN-13: solo se muestran los puntos que dio de alta el moderador; no se puede marcar
// un lugar libre (como un domicilio). Lo que se elige sigue siendo un puntoId.
import { useEffect } from 'react';
import { Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { PLANTEL } from '@/lib/config';
import { pinPlantel, pinPunto, pinPuntoElegido } from '@/lib/marcadores';
import type { PuntoEncuentro } from '@/lib/tipos';
import { MapaBase } from './MapaBase';

interface Props {
  puntos: PuntoEncuentro[];
  elegido: string;                       // id como texto (igual que el Select), '' si no hay
  alElegir: (id: string) => void;
}

const coordenadas = (p: PuntoEncuentro): [number, number] => [Number(p.lat), Number(p.lng)];

// Al llegar los puntos, encuadra el mapa para que se vean todos junto con el plantel
function EncuadrarTodos({ puntos }: { puntos: PuntoEncuentro[] }) {
  const mapa = useMap();
  useEffect(() => {
    if (puntos.length === 0) return;
    const limites = L.latLngBounds([PLANTEL, ...puntos.map(coordenadas)]);
    mapa.fitBounds(limites, { padding: [36, 36], maxZoom: 17 });
  }, [mapa, puntos]);
  return null;
}

// Si se elige desde la lista, el mapa viaja al punto para mostrar dónde queda
function SeguirElegido({ punto }: { punto?: PuntoEncuentro }) {
  const mapa = useMap();
  useEffect(() => {
    if (punto) mapa.flyTo(coordenadas(punto), Math.max(mapa.getZoom(), 17), { duration: 0.6 });
  }, [mapa, punto]);
  return null;
}

export function MapaPuntos({ puntos, elegido, alElegir }: Props) {
  const puntoElegido = puntos.find((p) => String(p.id) === elegido);

  return (
    <div className="relative">
      <MapaBase zoom={16} className="h-56">
        <EncuadrarTodos puntos={puntos} />
        <SeguirElegido punto={puntoElegido} />
        <Marker position={PLANTEL} icon={pinPlantel} interactive={false} keyboard={false} title="Plantel" zIndexOffset={-100} />
        {puntos.map((p) => {
          const esElegido = String(p.id) === elegido;
          return (
            <Marker
              // la key cambia al elegirlo: React crea el marcador de nuevo y la animación se repite
              key={`${p.id}-${esElegido}`}
              position={coordenadas(p)}
              icon={esElegido ? pinPuntoElegido : pinPunto}
              title={p.nombre}
              alt={`Punto de encuentro: ${p.nombre}`}
              eventHandlers={{
                click: () => alElegir(String(p.id)),
                // Leaflet hace el pin enfocable con Tab (role="button") pero no lo activa con teclado:
                // Enter o Espacio lo eligen, como cualquier botón
                keydown: (e) => {
                  const tecla = (e.originalEvent as KeyboardEvent).key;
                  if (tecla === 'Enter' || tecla === ' ') {
                    e.originalEvent.preventDefault();
                    alElegir(String(p.id));
                  }
                }
              }}
            >
              {/* Nombre siempre visible solo en el elegido; en los demás aparece al pasar el cursor */}
              <Tooltip direction="top" offset={[0, -44]} permanent={esElegido} className="etiqueta-punto">
                {p.nombre}
              </Tooltip>
            </Marker>
          );
        })}
      </MapaBase>
      {!puntoElegido && puntos.length > 0 && (
        <span className="pointer-events-none absolute bottom-3 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-marca/90 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-lg">
          👆 Toca un punto de encuentro
        </span>
      )}
    </div>
  );
}
