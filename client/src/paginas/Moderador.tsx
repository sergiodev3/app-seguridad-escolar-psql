// client/src/paginas/Moderador.tsx — Panel del moderador: alertas, reportes y configuración
import { useEffect, useState, type FormEvent } from 'react';
import { CircleMarker, Popup } from 'react-leaflet';
import { Check, CheckCheck, ClipboardList, Loader2, MapPin, MapPinOff, Phone, Save, Settings, ShieldAlert, Siren, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, textoDeError } from '@/lib/api';
import { FRANJAS, TIPOS, hora } from '@/lib/formato';
import type { Alerta, EstadoReporte, ReportePendiente } from '@/lib/tipos';
import { EncabezadoPagina } from '@/componentes/EncabezadoPagina';
import { EstadoVacio } from '@/componentes/EstadoVacio';
import { Campo } from '@/componentes/Campo';
import { MapaBase } from '@/componentes/MapaBase';
import { Badge } from '@/componentes/ui/badge';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Input } from '@/componentes/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/componentes/ui/tabs';

const conUbicacion = (a: Alerta) => a.lat !== null && a.lng !== null;

export function Moderador() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [reportes, setReportes] = useState<ReportePendiente[]>([]);
  const [telefono, setTelefono] = useState('');
  const [guardando, setGuardando] = useState(false);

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
      toast.success('Alerta marcada como atendida');
      cargarAlertas();
    } catch (error) {
      toast.error(textoDeError(error));
    }
  }

  // ---------- Reportes pendientes (Módulo 1) ----------
  async function moderar(id: number, estado: EstadoReporte) {
    try {
      await api(`/reportes/${id}`, { metodo: 'PATCH', datos: { estado } });
      if (estado === 'aprobado') toast.success('Reporte aprobado', { description: 'Ya aparece en el mapa.' });
      else toast('Reporte rechazado');
      cargarReportes();
    } catch (error) {
      toast.error(textoDeError(error));
    }
  }

  // ---------- Teléfono de la policía (RN-09) ----------
  async function guardarTelefono(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    try {
      await api('/config/policia', { metodo: 'PUT', datos: { telefono } });
      toast.success('Teléfono actualizado');
    } catch (error) {
      toast.error(textoDeError(error));
    }
    setGuardando(false);
  }

  const sinAtender = alertas.filter((a) => !a.atendida).length;

  return (
    <>
      <EncabezadoPagina titulo="Panel del moderador" descripcion="Atiende alertas y revisa reportes del día." icono={ShieldAlert}>
        {sinAtender > 0 && (
          <Badge variant="destructive" className="h-7 animate-pulse px-3 text-sm font-bold">
            {sinAtender} sin atender
          </Badge>
        )}
      </EncabezadoPagina>

      <Tabs defaultValue="alertas" className="gap-5">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="alertas"><Siren /> Alertas {alertas.length > 0 && <Badge variant="secondary" className="ml-1">{alertas.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="reportes"><ClipboardList /> Reportes {reportes.length > 0 && <Badge variant="secondary" className="ml-1">{reportes.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="ajustes"><Settings /> Ajustes</TabsTrigger>
        </TabsList>

        <TabsContent value="alertas" className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <MapaBase zoom={15} className="h-[50svh]">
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
          <div className="grid gap-3">
            {alertas.length === 0 && <EstadoVacio icono={CheckCheck} titulo="Sin alertas hoy">Todo en calma por ahora.</EstadoVacio>}
            {alertas.map((a) => (
              <Card key={a.id} size="sm" className={a.atendida ? 'opacity-70' : 'ring-2 ring-emergencia/40'}>
                <CardHeader>
                  <CardTitle className="font-bold">{a.nombre} <span className="font-medium text-muted-foreground">({a.grupo_escolar})</span></CardTitle>
                  <CardDescription>{hora(a.creada_en)}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5">
                  {a.atendida ? <Badge variant="secondary">Atendida</Badge> : <Badge variant="destructive">Sin atender</Badge>}
                  <Badge variant="outline">
                    {conUbicacion(a) ? <><MapPin /> Con ubicación</> : <><MapPinOff /> Sin ubicación</>}
                  </Badge>
                </CardContent>
                {!a.atendida && (
                  <CardFooter className="border-t py-3">
                    <Button type="button" className="w-full" onClick={() => atender(a.id)}><Check /> Marcar como atendida</Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reportes" className="grid gap-3 md:grid-cols-2">
          {reportes.length === 0 && (
            <div className="md:col-span-2"><EstadoVacio icono={ClipboardList} titulo="No hay reportes por revisar" /></div>
          )}
          {reportes.map((r) => (
            <Card key={r.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold">
                  <span className="size-2.5 rounded-full" style={{ background: TIPOS[r.tipo].color }} />
                  {TIPOS[r.tipo].etiqueta}
                </CardTitle>
                <CardDescription>{String(r.fecha).slice(0, 10)} · {FRANJAS[r.franja]}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <p className="rounded-lg bg-muted/60 p-3 text-sm">{r.descripcion}</p>
                {/* RN-07: si es anónimo, el servidor ni siquiera manda el autor */}
                <p className="text-xs text-muted-foreground">
                  Autor: <span className="font-semibold text-foreground">{r.anonimo ? 'Anónimo' : `${r.autor} (${r.grupo_escolar})`}</span>
                </p>
              </CardContent>
              <CardFooter className="gap-2 border-t py-3">
                <Button type="button" className="flex-1" onClick={() => moderar(r.id, 'aprobado')}><Check /> Aprobar</Button>
                <Button type="button" variant="outline" className="flex-1" onClick={() => moderar(r.id, 'rechazado')}><X /> Rechazar</Button>
              </CardFooter>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="ajustes">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-bold"><Phone className="size-4" /> Teléfono de la policía municipal</CardTitle>
              <CardDescription>Es el número que marca el botón de alerta (RN-09).</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={guardarTelefono} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Campo id="telefono" etiqueta="10 dígitos">
                    <Input
                      id="telefono" name="telefono" type="tel" inputMode="numeric" pattern="\d{10}" maxLength={10} required
                      value={telefono} onChange={(e) => setTelefono(e.target.value)} className="h-11 font-mono tracking-wider"
                    />
                  </Campo>
                </div>
                <Button type="submit" size="xl" disabled={guardando}>
                  {guardando ? <Loader2 className="animate-spin" /> : <Save />} Guardar
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
