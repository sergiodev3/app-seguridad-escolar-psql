// client/src/componentes/OpcionesChip.tsx — grupo de opciones con forma de "chip".
// Por dentro son <input type="radio"> nativos: funcionan con FormData, con teclado y con lectores
// de pantalla. Solo cambiamos cómo se ven con la variante has-checked: de Tailwind.
import { cn } from '@/lib/utils';

export interface Opcion {
  valor: string;
  etiqueta: string;
  color?: string;              // punto de color opcional (tipos de incidente)
}

interface Props {
  nombre: string;
  opciones: Opcion[];
  requerido?: boolean;
  valorInicial?: string;       // modo formulario (no controlado)
  valor?: string;              // modo controlado: el componente padre guarda la selección
  alCambiar?: (valor: string) => void;
  className?: string;
  etiquetaAccesible: string;
}

export function OpcionesChip({ nombre, opciones, requerido, valorInicial, valor, alCambiar, className, etiquetaAccesible }: Props) {
  const controlado = valor !== undefined;
  return (
    <div role="radiogroup" aria-label={etiquetaAccesible} className={cn('flex flex-wrap gap-2', className)}>
      {opciones.map((o) => (
        <label
          key={o.valor}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-sm font-medium transition-colors select-none',
            'hover:border-primary/40 hover:bg-secondary/60',
            'has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground',
            'has-focus-visible:ring-3 has-focus-visible:ring-ring/50'
          )}
        >
          <input
            type="radio"
            name={nombre}
            value={o.valor}
            required={requerido}
            className="sr-only"
            {...(controlado
              ? { checked: valor === o.valor, onChange: () => alCambiar?.(o.valor) }
              : { defaultChecked: valorInicial === o.valor })}
          />
          {o.color && <span className="size-2.5 rounded-full ring-2 ring-white/70" style={{ background: o.color }} />}
          {o.etiqueta}
        </label>
      ))}
    </div>
  );
}
