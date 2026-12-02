// client/src/componentes/MapaBase.tsx — mapa de Leaflet con las calles de OpenStreetMap
import type { ReactNode } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconoUrl from 'leaflet/dist/images/marker-icon.png';
import icono2xUrl from 'leaflet/dist/images/marker-icon-2x.png';
import sombraUrl from 'leaflet/dist/images/marker-shadow.png';
import { PLANTEL } from '@/lib/config';
import { cn } from '@/lib/utils';

// Vite renombra las imágenes al compilar: le decimos a Leaflet dónde quedaron los íconos del marcador
L.Icon.Default.mergeOptions({ iconUrl: iconoUrl, iconRetinaUrl: icono2xUrl, shadowUrl: sombraUrl });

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
