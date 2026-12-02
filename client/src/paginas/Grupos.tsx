// client/src/paginas/Grupos.tsx — Módulo 3: grupos para caminar juntos
import { useEffect, useState, type FormEvent } from 'react';
import { Footprints, Loader2, LogOut, MapPin, Plus, UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api, textoDeError } from '@/lib/api';
import { leerUsuario } from '@/lib/sesion';
import { FRANJAS, iniciales } from '@/lib/formato';
import type { Grupo, PuntoEncuentro } from '@/lib/tipos';
import { EncabezadoPagina } from '@/componentes/EncabezadoPagina';
import { EstadoVacio } from '@/componentes/EstadoVacio';
import { Campo } from '@/componentes/Campo';
import { MapaPuntos } from '@/componentes/MapaPuntos';
import { OpcionesChip } from '@/componentes/OpcionesChip';
import { Avatar, AvatarFallback, AvatarGroup } from '@/componentes/ui/avatar';
import { Badge } from '@/componentes/ui/badge';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Input } from '@/componentes/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/componentes/ui/select';
import { Skeleton } from '@/componentes/ui/skeleton';

const FRANJAS_GRUPO = [{ valor: 'entrada', etiqueta: FRANJAS.entrada }, { valor: 'salida', etiqueta: FRANJAS.salida }];

export function Grupos() {
  const usuario = leerUsuario()!;
  const [puntos, setPuntos] = useState<PuntoEncuentro[]>([]);
  const [grupos, setGrupos] = useState<Grupo[] | null>(null);    // null = cargando
  const [puntoId, setPuntoId] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargarGrupos = () => api<Grupo[]>('/grupos').then(setGrupos);

  useEffect(() => {
    // RN-13: el punto se elige de la lista del moderador, nunca se escribe un domicilio
    api<PuntoEncuentro[]>('/puntos').then(setPuntos);
    cargarGrupos();
  }, []);

  async function unirse(id: number) {
    try {
      const { mensaje } = await api<{ mensaje: string }>(`/grupos/${id}/unirse`, { metodo: 'POST' });
      toast.success(mensaje);
    } catch (error) {
      toast.error(textoDeError(error));        // por ejemplo: alguien ocupó el último lugar
    }
    cargarGrupos();
  }

  async function salir(id: number) {
    try {
      await api(`/grupos/${id}/unirse`, { metodo: 'DELETE' });
      toast('Saliste del grupo');
    } catch (error) {
      toast.error(textoDeError(error));
    }
    cargarGrupos();
  }

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    if (!puntoId) {
      toast.error('Elige un punto de encuentro');
      return;
    }
    setEnviando(true);
    try {
      await api('/grupos', {
        metodo: 'POST',
        // FormData siempre entrega texto: el servidor espera números enteros
        datos: { ...datos, puntoId: Number(puntoId), cupo: Number(datos.cupo) }
      });
      form.reset();
      setPuntoId('');
      toast.success('Grupo creado', { description: 'Ya eres su primer integrante.' });
      cargarGrupos();
    } catch (error) {
      toast.error(textoDeError(error));
    }
    setEnviando(false);
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Caminemos juntos"
        descripcion="Grupos de hoy para llegar o salir acompañados. Solo se muestra nombre y grupo."
        icono={Footprints}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {grupos === null && [0, 1].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
          {grupos?.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
              <EstadoVacio icono={Users} titulo="Todavía no hay grupos hoy">¡Crea el primero y otros se podrán unir!</EstadoVacio>
            </div>
          )}
          {grupos?.map((g) => {
            const soyIntegrante = g.miembros.some((m) => m.id === usuario.id);
            const lleno = g.integrantes >= g.cupo;
            const porcentaje = Math.min(100, (g.integrantes / g.cupo) * 100);
            return (
              <Card key={g.id} className={soyIntegrante ? 'ring-2 ring-primary/40' : undefined}>
                <CardHeader>
                  <CardTitle className="truncate text-lg font-bold">{g.ruta}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {g.punto}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary">{FRANJAS[g.franja]}</Badge>
                    {soyIntegrante && <Badge>Tu grupo</Badge>}
                    {lleno && !soyIntegrante && <Badge variant="outline">Lleno</Badge>}
                  </div>
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted-foreground">
                      <span>Integrantes</span><span>{g.integrantes}/{g.cupo}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className={lleno ? 'h-full bg-ambar' : 'h-full bg-primary'} style={{ width: `${porcentaje}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <AvatarGroup>
                      {g.miembros.slice(0, 4).map((m) => (
                        <Avatar key={m.id} size="sm"><AvatarFallback className="text-[0.65rem] font-bold">{iniciales(m.nombre)}</AvatarFallback></Avatar>
                      ))}
                    </AvatarGroup>
                    <p className="truncate text-xs text-muted-foreground">
                      {g.miembros.map((m) => `${m.nombre} (${m.grupo_escolar})`).join(', ')}
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="border-t bg-muted/40 py-3">
                  {soyIntegrante
                    ? <Button type="button" variant="outline" className="w-full" onClick={() => salir(g.id)}><LogOut /> Salir del grupo</Button>
                    : <Button type="button" className="w-full" disabled={lleno} onClick={() => unirse(g.id)}><UserPlus /> {lleno ? 'Grupo lleno' : 'Unirme'}</Button>}
                </CardFooter>
              </Card>
            );
          })}
        </section>

        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle className="font-bold">Crear un grupo</CardTitle>
            <CardDescription>Serás su primer integrante.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={crear} className="grid gap-4">
              <Campo id="puntoId" etiqueta="Punto de encuentro" ayuda="Toca un pin en el mapa o elígelo de la lista.">
                {/* Mapa y lista comparten el mismo estado (puntoId): elegir en uno actualiza el otro */}
                <MapaPuntos puntos={puntos} elegido={puntoId} alElegir={setPuntoId} />
                <Select value={puntoId} onValueChange={setPuntoId}>
                  {/* El texto elegido se corta con "…" si no cabe; completo se lee al abrir la lista */}
                  <SelectTrigger
                    id="puntoId"
                    className="h-11 w-full min-w-0 *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate"
                  >
                    <SelectValue placeholder="Elige un punto" />
                  </SelectTrigger>
                  <SelectContent className="z-[1200]">
                    {puntos.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.nombre}{p.descripcion ? ` — ${p.descripcion}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Campo>
              <Campo id="ruta" etiqueta="Ruta" ayuda="Colonia o calle hacia donde van.">
                <Input id="ruta" name="ruta" required maxLength={100} className="h-11" />
              </Campo>
              <Campo etiqueta="Horario">
                <OpcionesChip nombre="franja" opciones={FRANJAS_GRUPO} requerido valorInicial="salida" etiquetaAccesible="Horario" />
              </Campo>
              <Campo id="cupo" etiqueta="Cupo" ayuda="De 2 a 10 personas.">
                <Input id="cupo" name="cupo" type="number" min={2} max={10} defaultValue={4} required className="h-11" />
              </Campo>
              <Button type="submit" size="xl" disabled={enviando}>
                {enviando ? <Loader2 className="animate-spin" /> : <Plus />} Crear grupo
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
