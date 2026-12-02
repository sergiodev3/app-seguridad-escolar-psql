// client/src/componentes/Logo.tsx — marca de la app: escudo + nombre
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, conTexto = true }: { className?: string; conTexto?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-ambar text-marca shadow-sm shadow-black/20">
        <ShieldCheck className="size-5" strokeWidth={2.4} />
      </span>
      {conTexto && (
        <span className="leading-tight">
          <span className="block text-[0.95rem] font-extrabold tracking-tight">Seguridad Escolar</span>
          <span className="block text-[0.7rem] font-medium uppercase tracking-[0.14em] opacity-70">Llega y sal seguro</span>
        </span>
      )}
    </span>
  );
}
