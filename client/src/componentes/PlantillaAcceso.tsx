// client/src/componentes/PlantillaAcceso.tsx — marco de las pantallas sin sesión (login y registro)
import type { ReactNode } from 'react';
import { Bell, MapPinned, Users } from 'lucide-react';
import { Logo } from './Logo';

const PUNTOS = [
  { icono: Bell, texto: 'Pide ayuda manteniendo un botón 2 segundos' },
  { icono: MapPinned, texto: 'Conoce las zonas de riesgo cerca del plantel' },
  { icono: Users, texto: 'Organízate para caminar acompañado' }
];

export function PlantillaAcceso({ children }: { children: ReactNode }) {
  return (
    <div className="fondo-marca min-h-svh text-white">
      {/* Instalada en iPhone, deja libre la zona de la hora y de la barra de inicio */}
      <div className="textura-puntos min-h-svh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid min-h-svh max-w-5xl items-center gap-10 px-5 py-10 md:grid-cols-[1fr_minmax(0,420px)] md:gap-16">
          <section className="space-y-6">
            <Logo />
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-5xl">
              Tu camino a la escuela, <span className="text-ambar">más seguro</span> y en grupo.
            </h1>
            <ul className="hidden space-y-3 md:block">
              {PUNTOS.map(({ icono: Icono, texto }) => (
                <li key={texto} className="flex items-center gap-3 text-white/85">
                  <span className="grid size-9 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15">
                    <Icono className="size-4" />
                  </span>
                  {texto}
                </li>
              ))}
            </ul>
          </section>
          <section className="text-foreground">{children}</section>
        </div>
      </div>
    </div>
  );
}
