// client/src/componentes/PlantillaApp.tsx — marco de las pantallas con sesión:
// encabezado arriba, menú inferior en celular y menú en el encabezado en pantallas grandes.
import { Suspense } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { House, LogOut, Map, MessageSquareWarning, ShieldAlert, UserRound, Users, type LucideIcon } from 'lucide-react';
import { cerrarSesion, leerUsuario } from '@/lib/sesion';
import { iniciales } from '@/lib/formato';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/componentes/ui/avatar';
import { Button } from '@/componentes/ui/button';
import { Cargando } from './Cargando';
import { Logo } from './Logo';

interface Destino {
  a: string;
  texto: string;
  icono: LucideIcon;
}

const MENU: Destino[] = [
  { a: '/inicio', texto: 'Inicio', icono: House },
  { a: '/reportar', texto: 'Reportar', icono: MessageSquareWarning },
  { a: '/mapa', texto: 'Mapa', icono: Map },
  { a: '/grupos', texto: 'Grupos', icono: Users },
  { a: '/perfil', texto: 'Perfil', icono: UserRound }
];

export function PlantillaApp() {
  const usuario = leerUsuario()!;          // RutaPrivada ya garantizó que hay sesión
  const esModerador = usuario.rol === 'moderador';

  return (
    <div className="min-h-svh pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10">
      {/* pt-[env(safe-area-inset-top)]: instalada en iPhone, deja libre la zona de la hora y la batería */}
      <header className="fondo-marca sticky top-0 z-[1100] pt-[env(safe-area-inset-top)] text-white shadow-lg shadow-marca/20">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
          <Link to="/inicio" aria-label="Ir al inicio"><Logo /></Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Menú principal">
            {MENU.map(({ a, texto }) => (
              <NavLink
                key={a}
                to={a}
                className={({ isActive }) => cn(
                  'rounded-lg px-3 py-2 text-sm font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white',
                  isActive && 'bg-white/15 text-white'
                )}
              >
                {texto}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Solo mostramos el acceso; la protección real es soloRol('moderador') en el servidor */}
            {esModerador && (
              <Button asChild size="sm" className="bg-ambar text-marca hover:bg-ambar/90">
                <Link to="/moderador"><ShieldAlert /> Panel</Link>
              </Button>
            )}
            <Avatar className="hidden ring-2 ring-white/25 sm:flex">
              <AvatarFallback className="bg-white/15 text-xs font-bold text-white">{iniciales(usuario.nombre)}</AvatarFallback>
            </Avatar>
            <Button
              size="icon"
              variant="ghost"
              className="text-white/80 hover:bg-white/10 hover:text-white"
              onClick={cerrarSesion}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        {/* Mientras llega el código de la página, el encabezado y el menú siguen visibles */}
        <Suspense fallback={<Cargando />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Menú inferior tipo app: solo en celular, al alcance del pulgar.
          env(safe-area-inset-bottom): en iPhone sin botón, queda arriba de la barra de inicio */}
      <nav
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[1100] rounded-2xl border bg-card/95 p-1.5 shadow-xl shadow-marca/15 backdrop-blur md:hidden"
        aria-label="Menú principal"
      >
        <ul className="grid grid-cols-5">
          {MENU.map(({ a, texto, icono: Icono }) => (
            <li key={a}>
              <NavLink
                to={a}
                className={({ isActive }) => cn(
                  'flex flex-col items-center gap-1 rounded-xl py-2 text-[0.7rem] font-semibold text-muted-foreground transition-colors',
                  isActive && 'bg-secondary text-primary'
                )}
              >
                <Icono className="size-5" />
                {texto}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

    </div>
  );
}
