// client/src/componentes/InstalarApp.tsx — invita a instalar la app en el celular
import { useState, useSyncExternalStore } from 'react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { formaDeInstalar, instalar, suscribirInstalacion } from '@/lib/instalacion';
import { cn } from '@/lib/utils';
import { Button } from '@/componentes/ui/button';

const CLAVE_OCULTO = 'instalar-app:oculto';

export function InstalarApp({ className }: { className?: string }) {
  // useSyncExternalStore: el componente se actualiza cuando Chrome avisa que se puede instalar
  const forma = useSyncExternalStore(suscribirInstalacion, formaDeInstalar);
  const [oculto, setOculto] = useState(() => localStorage.getItem(CLAVE_OCULTO) === '1');

  if (oculto || forma === 'instalada' || forma === 'no-disponible') return null;

  const ocultar = () => {
    localStorage.setItem(CLAVE_OCULTO, '1');
    setOculto(true);
  };

  async function alInstalar() {
    if (await instalar()) toast.success('¡Listo! Ya la tienes en tu pantalla de inicio');
  }

  return (
    <aside
      aria-label="Instalar la app"
      className={cn('relative flex gap-3 rounded-xl bg-card p-4 pr-10 text-card-foreground ring-1 ring-foreground/10 shadow-sm', className)}
    >
      <img src="/pwa-64x64.png" alt="" className="size-11 shrink-0 rounded-xl" />
      <div className="grid gap-2 text-sm">
        <p className="font-bold">Instala Seguridad Escolar</p>

        {forma === 'boton' && (
          <>
            <p className="text-muted-foreground">Ábrela como una app, desde tu pantalla de inicio.</p>
            <Button size="sm" className="w-fit" onClick={alInstalar}><Download /> Instalar app</Button>
          </>
        )}

        {forma === 'ios' && (
          <ol className="grid gap-1.5 text-muted-foreground">
            <li className="flex items-center gap-1.5">
              1. Toca <Share className="size-4 text-primary" aria-label="Compartir" /> <b className="text-foreground">Compartir</b> en la barra de Safari
            </li>
            <li className="flex items-center gap-1.5">
              2. Elige <SquarePlus className="size-4 text-primary" aria-hidden="true" /> <b className="text-foreground">Agregar a inicio</b>
            </li>
          </ol>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2 text-muted-foreground"
        onClick={ocultar}
        aria-label="No mostrar de nuevo"
      >
        <X />
      </Button>
    </aside>
  );
}
