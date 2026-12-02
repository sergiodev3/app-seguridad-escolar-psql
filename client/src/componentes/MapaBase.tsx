// client/src/componentes/MapaBase.tsx — mapa de Leaflet con las calles de OpenStreetMap
import type { CSSProperties, ReactNode } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconoUrl from 'leaflet/dist/images/marker-icon.png';
import icono2xUrl from 'leaflet/dist/images/marker-icon-2x.png';
import sombraUrl from 'leaflet/dist/images/marker-shadow.png';
import { PLANTEL } from '../lib/config';

// Vite renombra las imágenes al compilar: le decimos a Leaflet dónde quedaron los íconos del marcador
L.Icon.Default.mergeOptions({ iconUrl: iconoUrl, iconRetinaUrl: icono2xUrl, shadowUrl: sombraUrl });

interface Props {
  zoom: number;
  style?: CSSProperties;
  children?: ReactNode;          // capas: marcadores, círculos, eventos...
}

export function MapaBase({ zoom, style, children }: Props) {
  return (
    <MapContainer center={PLANTEL} zoom={zoom} id="mapa" style={style}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution="&copy; OpenStreetMap" />
      {children}
    </MapContainer>
  );
}
