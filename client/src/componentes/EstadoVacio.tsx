// client/src/componentes/EstadoVacio.tsx — qué mostrar cuando una lista no tiene elementos
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function EstadoVacio({ icono: Icono, titulo, children }: { icono: LucideIcon; titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card/60 px-6 py-10 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-full bg-secondary text-primary">
        <Icono className="size-6" />
      </span>
      <p className="font-semibold">{titulo}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
    </div>
  );
}
