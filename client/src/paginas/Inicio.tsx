// client/src/paginas/Inicio.tsx — pantalla principal: botón de alerta y accesos rápidos
import { Link } from 'react-router-dom';
import { ChevronRight, Map, MessageSquareWarning, ShieldAlert, UserRound, Users, type LucideIcon } from 'lucide-react';
import { leerUsuario } from '@/lib/sesion';
import { saludo } from '@/lib/formato';
import { cn } from '@/lib/utils';
import { BotonAlerta } from '@/componentes/BotonAlerta';
import { InstalarApp } from '@/componentes/InstalarApp';
import { Card } from '@/componentes/ui/card';

interface Acceso {
  a: string;
  titulo: string;
  texto: string;
  icono: LucideIcon;
  tono: string;                // colores del recuadro del ícono
}

const ACCESOS: Acceso[] = [
  { a: '/reportar', titulo: 'Reportar incidente', texto: 'Avisa lo que viste, incluso de forma anónima', icono: MessageSquareWarning, tono: 'bg-orange-100 text-orange-700' },
  { a: '/mapa', titulo: 'Mapa de zonas', texto: 'Mira dónde ha habido incidentes', icono: Map, tono: 'bg-sky-100 text-sky-700' },
  { a: '/grupos', titulo: 'Caminemos juntos', texto: 'Únete a un grupo para llegar o salir', icono: Users, tono: 'bg-emerald-100 text-emerald-700' },
  { a: '/perfil', titulo: 'Mis contactos', texto: 'A quién avisar en una emergencia', icono: UserRound, tono: 'bg-violet-100 text-violet-700' }
];

export function Inicio() {
  const usuario = leerUsuario()!;      // RutaPrivada ya garantizó que hay sesión
  const nombreCorto = usuario.nombre.split(' ')[0];
  const accesos: Acceso[] = usuario.rol === 'moderador'
    ? [...ACCESOS, { a: '/moderador', titulo: 'Panel del moderador', texto: 'Alertas, reportes y configuración', icono: ShieldAlert, tono: 'bg-amber-100 text-amber-800' }]
    : ACCESOS;

  // grid-cols-1 = minmax(0,1fr): sin columnas explícitas, la columna "auto" crece hasta el texto
  // sin saltos (truncate) más largo y la página se desborda a lo ancho en el celular
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
      <section className="space-y-2 md:col-span-2">
        <p className="text-sm font-semibold text-muted-foreground">{saludo()},</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{nombreCorto} 👋</h1>
      </section>

      {/* Solo aparece si se puede instalar y aún no está instalada */}
      <InstalarApp className="-mt-4 md:col-span-2" />

      <Card className="items-center gap-2 bg-gradient-to-b from-card to-red-50/60 py-8">
        <p className="text-sm font-bold tracking-[0.14em] text-emergencia uppercase">¿Estás en peligro?</p>
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          Mantén presionado el botón. Si lo sueltas antes de 2 segundos, se cancela.
        </p>
        <BotonAlerta />
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-bold tracking-[0.14em] text-muted-foreground uppercase">Accesos rápidos</h2>
        <ul className="grid grid-cols-1 gap-3">
          {accesos.map(({ a, titulo, texto, icono: Icono, tono }) => (
            <li key={a}>
              <Link
                to={a}
                className="group flex items-center gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marca/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className={cn('grid size-12 shrink-0 place-items-center rounded-xl', tono)}>
                  <Icono className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{titulo}</span>
                  <span className="block truncate text-sm text-muted-foreground">{texto}</span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
