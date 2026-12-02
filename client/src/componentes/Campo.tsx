// client/src/componentes/Campo.tsx — etiqueta + control + ayuda opcional, siempre con el mismo espaciado
import type { ReactNode } from 'react';
import { Label } from '@/componentes/ui/label';

interface Props {
  id?: string;
  etiqueta: string;
  ayuda?: string;
  children: ReactNode;
}

export function Campo({ id, etiqueta, ayuda, children }: Props) {
  return (
    // min-w-0: en un grid, un hijo no se encoge por debajo de su contenido (min-width: auto).
    // Sin esto, un texto largo que no se parte (ej. un select) ensancha toda la columna del formulario.
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id} className="text-sm font-semibold">{etiqueta}</Label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
    </div>
  );
}
