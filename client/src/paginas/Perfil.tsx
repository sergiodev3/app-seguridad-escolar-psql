// client/src/paginas/Perfil.tsx — Base: datos del usuario y contactos de confianza (máx. 2)
import { useEffect, useState, type FormEvent } from 'react';
import { Info, Loader2, LogOut, Phone, Plus, Trash2, UserRound, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api, textoDeError } from '@/lib/api';
import { cerrarSesion } from '@/lib/sesion';
import { iniciales } from '@/lib/formato';
import type { Contacto, Perfil as DatosPerfil } from '@/lib/tipos';
import { EncabezadoPagina } from '@/componentes/EncabezadoPagina';
import { EstadoVacio } from '@/componentes/EstadoVacio';
import { Campo } from '@/componentes/Campo';
import { Alert, AlertDescription } from '@/componentes/ui/alert';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/componentes/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/componentes/ui/avatar';
import { Badge } from '@/componentes/ui/badge';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Input } from '@/componentes/ui/input';
import { Skeleton } from '@/componentes/ui/skeleton';

const MAX_CONTACTOS = 2;

export function Perfil() {
  const [yo, setYo] = useState<DatosPerfil | null>(null);
  const [contactos, setContactos] = useState<Contacto[] | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cargarContactos = () => api<Contacto[]>('/contactos').then(setContactos);

  useEffect(() => {
    api<DatosPerfil>('/auth/yo').then(setYo);
    cargarContactos();
  }, []);

  async function eliminar(id: number) {
    try {
      await api(`/contactos/${id}`, { metodo: 'DELETE' });
      toast('Contacto eliminado');
      cargarContactos();
    } catch (error) {
      toast.error(textoDeError(error));
    }
  }

  async function agregar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    setEnviando(true);
    try {
      await api('/contactos', { metodo: 'POST', datos });
      form.reset();
      toast.success('Contacto agregado');
      cargarContactos();
    } catch (error) {
      toast.error(textoDeError(error));
    }
    setEnviando(false);
  }

  const lleno = (contactos?.length ?? 0) >= MAX_CONTACTOS;   // RN: máximo 2

  return (
    <>
      <EncabezadoPagina titulo="Mi perfil" descripcion="Tus datos y las personas a quienes avisar." icono={UserRound}>
        <Button variant="outline" onClick={cerrarSesion}><LogOut /> Cerrar sesión</Button>
      </EncabezadoPagina>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        {/* React escapa el texto: un nombre con "<script>" se muestra como texto y no se ejecuta */}
        <Card className="overflow-hidden pt-0">
          <div className="fondo-marca textura-puntos h-20" />
          <CardContent className="-mt-10 grid justify-items-center gap-2 text-center">
            <Avatar className="size-20 ring-4 ring-card">
              <AvatarFallback className="bg-ambar text-xl font-extrabold text-marca">{yo ? iniciales(yo.nombre) : '…'}</AvatarFallback>
            </Avatar>
            {yo ? (
              <>
                <p className="text-lg font-extrabold">{yo.nombre}</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <Badge variant="secondary">Matrícula {yo.matricula}</Badge>
                  <Badge variant="secondary">Grupo {yo.grupo_escolar}</Badge>
                  <Badge className="capitalize">{yo.rol}</Badge>
                </div>
              </>
            ) : (
              <>
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-5 w-52" />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-bold">Contactos de confianza</CardTitle>
            <CardDescription>Hasta {MAX_CONTACTOS}. Se usan para avisarles por WhatsApp en una emergencia.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {contactos === null && <Skeleton className="h-16 rounded-xl" />}
            {contactos?.length === 0 && (
              <EstadoVacio icono={Users} titulo="Aún no tienes contactos">Agrega a un familiar o a alguien de confianza.</EstadoVacio>
            )}
            {contactos?.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border p-3">
                <Avatar><AvatarFallback className="font-bold">{iniciales(c.nombre)}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.nombre}</p>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground"><Phone className="size-3.5" /> {c.telefono}</p>
                </div>
                {/* AlertDialog reemplaza a confirm(): mismo resultado, pero no bloquea la página y respeta el diseño */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Eliminar a ${c.nombre}`} className="text-muted-foreground hover:text-destructive">
                      <Trash2 />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar este contacto?</AlertDialogTitle>
                      <AlertDialogDescription>{c.nombre} ya no recibirá tus avisos de emergencia.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction variant="destructive" onClick={() => eliminar(c.id)}>Eliminar</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}

            {lleno ? (
              <Alert>
                <Info />
                <AlertDescription>Ya tienes {MAX_CONTACTOS} contactos. Elimina uno para agregar otro.</AlertDescription>
              </Alert>
            ) : contactos !== null && (
              <form onSubmit={agregar} className="grid gap-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <Campo id="nombre" etiqueta="Nombre">
                  <Input id="nombre" name="nombre" required className="h-11 bg-card" />
                </Campo>
                <Campo id="telefono" etiqueta="Teléfono (10 dígitos)">
                  <Input id="telefono" name="telefono" type="tel" inputMode="numeric" pattern="\d{10}" maxLength={10} required className="h-11 bg-card" />
                </Campo>
                <Button type="submit" size="xl" disabled={enviando}>
                  {enviando ? <Loader2 className="animate-spin" /> : <Plus />} Agregar
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
