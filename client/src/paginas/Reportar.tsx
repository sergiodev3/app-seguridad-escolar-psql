// client/src/paginas/Reportar.tsx — Módulo 1: formulario de reporte
import { useEffect, useState, type FormEvent } from 'react';
import { Marker, useMap, useMapEvents } from 'react-leaflet';
import type { Marker as LeafletMarker } from 'leaflet';
import { CheckCircle2, Crosshair, EyeOff, Loader2, MapPin, MessageSquareWarning, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, textoDeError } from '@/lib/api';
import { PLANTEL } from '@/lib/config';
import { FRANJAS, TIPOS, hoyIso } from '@/lib/formato';
import { pinPlantel, pinReporte } from '@/lib/marcadores';
import type { Ubicacion } from '@/lib/tipos';
import { EncabezadoPagina } from '@/componentes/EncabezadoPagina';
import { Campo } from '@/componentes/Campo';
import { MapaBase } from '@/componentes/MapaBase';
import { OpcionesChip } from '@/componentes/OpcionesChip';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Checkbox } from '@/componentes/ui/checkbox';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';
import { Textarea } from '@/componentes/ui/textarea';

const OPCIONES_TIPO = Object.entries(TIPOS).map(([valor, t]) => ({ valor, etiqueta: t.etiqueta, color: t.color }));
const OPCIONES_FRANJA = Object.entries(FRANJAS).map(([valor, etiqueta]) => ({ valor, etiqueta }));

// Opción 1: tocar el mapa. Este componente no dibuja nada, solo escucha clics del mapa
function AlTocarMapa({ alTocar }: { alTocar: (u: Ubicacion) => void }) {
  useMapEvents({ click: (e) => alTocar({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

// Lleva el mapa a un punto. Solo se usa con el GPS: si el alumno toca o arrastra el pin,
// ya está viendo esa zona y moverle el mapa sería molesto.
function VolarA({ destino }: { destino: Ubicacion | null }) {
  const mapa = useMap();
  useEffect(() => {
    if (destino) mapa.flyTo([destino.lat, destino.lng], 17, { duration: 0.8 });
  }, [mapa, destino]);
  return null;
}

export function Reportar() {
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const [destinoGps, setDestinoGps] = useState<Ubicacion | null>(null);
  const [anonimo, setAnonimo] = useState(false);
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function usarGps() {   // Opción 2: GPS
    setBuscandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const aqui = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUbicacion(aqui);
        setDestinoGps(aqui);
        setBuscandoGps(false);
      },
      () => {
        toast.error('No se pudo obtener tu ubicación', { description: 'Toca el mapa para marcarla.' });
        setBuscandoGps(false);
      }
    );
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!ubicacion) {
      toast.error('Marca en el mapa dónde ocurrió');
      return;
    }
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    setEnviando(true);
    try {
      await api('/reportes', { metodo: 'POST', datos: { ...datos, anonimo, ...ubicacion } });
      form.reset();
      setAnonimo(false);
      toast.success('¡Gracias por reportar!', {
        description: 'Un moderador lo revisará antes de que aparezca en el mapa.'
      });
    } catch (error) {
      toast.error(textoDeError(error));
    }
    setEnviando(false);
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Reportar incidente"
        descripcion="Tu reporte ayuda a que todos sepan qué zonas evitar."
        icono={MessageSquareWarning}
      />

      <form onSubmit={enviar} className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle className="font-bold">¿Qué pasó?</CardTitle>
            <CardDescription>Describe sin nombres de personas.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <OpcionesChip nombre="tipo" opciones={OPCIONES_TIPO} requerido etiquetaAccesible="Tipo de incidente" />
            <Campo id="descripcion" etiqueta="Descripción breve">
              <Textarea id="descripcion" name="descripcion" rows={3} required placeholder="Ej. Un auto se detuvo varias veces junto a la entrada" />
            </Campo>
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo id="fecha" etiqueta="Fecha">
                <Input id="fecha" name="fecha" type="date" required defaultValue={hoyIso()} max={hoyIso()} className="h-11" />
              </Campo>
              <Campo etiqueta="Horario">
                <OpcionesChip nombre="franja" opciones={OPCIONES_FRANJA} requerido valorInicial="entrada" etiquetaAccesible="Horario" />
              </Campo>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-bold">¿Dónde fue?</CardTitle>
            <CardDescription>Toca el mapa o usa tu ubicación actual. Puedes arrastrar el pin para ajustarlo.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="relative">
              <MapaBase zoom={16} className="h-[42svh]">
                <AlTocarMapa alTocar={setUbicacion} />
                <VolarA destino={destinoGps} />
                {/* Referencia para orientarse: dónde está la escuela */}
                <Marker position={PLANTEL} icon={pinPlantel} interactive={false} keyboard={false} title="Plantel" zIndexOffset={-100} />
                {ubicacion && (
                  <Marker
                    position={[ubicacion.lat, ubicacion.lng]}
                    icon={pinReporte}
                    draggable
                    autoPan
                    eventHandlers={{
                      // Opción 3: arrastrar el pin para afinar el punto
                      dragend: (e) => {
                        const { lat, lng } = (e.target as LeafletMarker).getLatLng();
                        setUbicacion({ lat, lng });
                      }
                    }}
                  />
                )}
              </MapaBase>
              {/* Pista sobre el mapa solo mientras no hay pin: así nunca lo tapa.
                  pointer-events-none para que los toques lleguen al mapa */}
              {!ubicacion && (
                <span className="pointer-events-none absolute bottom-3 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-marca/90 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-lg">
                  👆 Toca donde ocurrió
                </span>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={usarGps}
                disabled={buscandoGps}
                className="absolute top-3 right-3 z-[500] bg-card shadow-md"
              >
                {buscandoGps ? <Loader2 className="animate-spin" /> : <Crosshair />} Mi ubicación
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm font-medium">
              {ubicacion
                ? (
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-exito" />
                    <span>Ubicación marcada <span className="font-normal text-muted-foreground">· arrastra el pin para ajustarla</span></span>
                  </span>
                )
                : <span className="flex items-center gap-2 text-muted-foreground"><MapPin className="size-4" /> Aún no marcas la ubicación</span>}
              {ubicacion && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setUbicacion(null)}>
                  <X /> Quitar
                </Button>
              )}
            </div>

            <Label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-muted/50 p-4 has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-secondary">
              <Checkbox checked={anonimo} onCheckedChange={(v) => setAnonimo(v === true)} className="mt-0.5" />
              <span className="grid gap-1">
                <span className="flex items-center gap-1.5 font-semibold"><EyeOff className="size-4" /> Enviar de forma anónima</span>
                <span className="text-xs font-normal text-muted-foreground">El moderador no verá tu nombre (RN-07).</span>
              </span>
            </Label>

            <Button type="submit" size="xl" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <Send />} Enviar reporte
            </Button>
          </CardContent>
        </Card>
      </form>
    </>
  );
}
