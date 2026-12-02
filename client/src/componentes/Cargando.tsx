// client/src/componentes/Cargando.tsx — indicador mientras se descarga una pantalla
import { Loader2 } from 'lucide-react';

export function Cargando() {
  return (
    <div className="grid min-h-[40svh] place-items-center text-muted-foreground">
      <Loader2 className="size-6 animate-spin" aria-label="Cargando" />
    </div>
  );
}
