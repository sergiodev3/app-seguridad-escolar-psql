// client/src/componentes/MapaBase.tsx — mapa de Leaflet con las calles de OpenStreetMap
// Los pines se dibujan con SVG (ver lib/marcadores.ts), por eso no se configuran imágenes aquí.
import type { ReactNode } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { PLANTEL } from '@/lib/config';
import { cn } from '@/lib/utils';

interface Props {
  zoom: number;
  className?: string;            // por ejemplo la altura: 'h-[60svh]'
  children?: ReactNode;          // capas: marcadores, círculos, eventos...
}

export function MapaBase({ zoom, className, children }: Props) {
  return (
    <MapContainer
      center={PLANTEL}
      zoom={zoom}
      className={cn('h-[55svh] w-full overflow-hidden rounded-xl ring-1 ring-foreground/10', className)}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="&copy; OpenStreetMap" />
      {children}
    </MapContainer>
  );
}
