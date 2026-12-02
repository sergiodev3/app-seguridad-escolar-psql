// client/src/componentes/EncabezadoPagina.tsx — título, descripción e ícono de cada pantalla
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface Props {
  titulo: string;
  descripcion?: ReactNode;
  icono: LucideIcon;
  children?: ReactNode;          // acciones a la derecha
}

export function EncabezadoPagina({ titulo, descripcion, icono: Icono, children }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
          <Icono className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{titulo}</h1>
          {descripcion && <p className="mt-0.5 text-sm text-muted-foreground">{descripcion}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
