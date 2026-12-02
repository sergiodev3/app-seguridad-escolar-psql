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
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-sm font-semibold">{etiqueta}</Label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
    </div>
  );
}
