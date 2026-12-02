// client/src/componentes/BotonAlerta.tsx — Módulo 2: botón de alerta
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Phone, Siren } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { obtenerUbicacion } from '@/lib/ubicacion';
import type { Contacto } from '@/lib/tipos';
import { cn } from '@/lib/utils';
import { Button } from '@/componentes/ui/button';

const TIEMPO_MS = 2000;   // RN-08: mantener presionado 2 segundos

// Anillo de progreso: un círculo SVG cuyo trazo se "dibuja" mientras se mantiene presionado
const RADIO = 46;
const PERIMETRO = 2 * Math.PI * RADIO;

export function BotonAlerta() {
  const [telefono, setTelefono] = useState<string | null>(null);
  const [presionando, setPresionando] = useState(false);
  const [llamando, setLlamando] = useState(false);
  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => {
    api<{ telefono: string }>('/config/policia').then((r) => setTelefono(r.telefono));
    return () => clearTimeout(temporizador.current);      // al salir de la página, no dejar nada pendiente
  }, []);

  async function dispararAlerta() {
    setLlamando(true);
    const ubicacion = await obtenerUbicacion();
    // Registrar la alerta NO debe impedir la llamada: si falla, se llama igual
    api('/alertas', { metodo: 'POST', datos: ubicacion ?? {} }).catch(() => {});
    location.href = `tel:${telefono}`;
  }

  const empezar = () => {
    if (!telefono) return;                                // aún no llega el número
    setPresionando(true);
    navigator.vibrate?.(30);                              // pequeña confirmación táctil
    temporizador.current = window.setTimeout(dispararAlerta, TIEMPO_MS);
  };
  const cancelar = () => {
    clearTimeout(temporizador.current);
    setPresionando(false);
  };

  async function avisarContacto() {
    const [contacto] = await api<Contacto[]>('/contactos');
    if (!contacto) {
      toast.warning('Primero agrega un contacto', { description: 'Hazlo en la sección Perfil.' });
      return;
    }
    const ubicacion = await obtenerUbicacion();
    const liga = ubicacion ? ` Mi ubicación: https://maps.google.com/?q=${ubicacion.lat},${ubicacion.lng}` : '';
    const texto = encodeURIComponent(`Necesito ayuda, estoy cerca de la escuela.${liga}`);
    location.href = `https://wa.me/52${contacto.telefono}?text=${texto}`;
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative isolate grid place-items-center py-4">
        <button
          type="button"
          onPointerDown={empezar}
          onPointerUp={cancelar}           // soltó antes de 2 s
          onPointerLeave={cancelar}        // deslizó el dedo fuera
          onContextMenu={(e) => e.preventDefault()}   // evita el menú de "mantener presionado" del celular
          disabled={!telefono || llamando}
          aria-label="Mantén presionado 2 segundos para llamar a la policía"
          className={cn(
            'relative grid size-56 touch-none place-items-center rounded-full bg-emergencia text-white select-none',
            'shadow-[0_20px_50px_-12px] shadow-emergencia/60 ring-8 ring-emergencia/15 transition-transform duration-200',
            'focus-visible:ring-emergencia/40 focus-visible:outline-none disabled:opacity-70',
            !presionando && !llamando && 'halo-alerta',
            presionando && 'scale-95'
          )}
        >
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r={RADIO} fill="none" stroke="white" strokeOpacity={0.18} strokeWidth={3} />
            <circle
              cx="50" cy="50" r={RADIO} fill="none" stroke="white" strokeWidth={3.5} strokeLinecap="round"
              strokeDasharray={PERIMETRO}
              strokeDashoffset={presionando || llamando ? 0 : PERIMETRO}
              style={{ transition: presionando ? `stroke-dashoffset ${TIEMPO_MS}ms linear` : 'stroke-dashoffset 200ms ease-out' }}
            />
          </svg>
          <span className="flex flex-col items-center gap-2 px-6 text-center">
            <Siren className={cn('size-12', presionando && 'animate-pulse')} strokeWidth={2} />
            <span className="text-lg leading-tight font-extrabold tracking-wide">
              {llamando ? 'LLAMANDO…' : presionando ? 'SIGUE…' : 'MANTÉN 2 s'}
            </span>
            <span className="text-xs font-medium text-white/80">
              {llamando ? 'Abriendo la llamada a la policía' : 'para llamar a la policía'}
            </span>
          </span>
        </button>
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <Button asChild variant="outline" size="xl" className="bg-card">
          <a href="tel:911"><Phone /> Llamar al 911</a>
        </Button>
        <Button type="button" variant="outline" size="xl" className="bg-card" onClick={avisarContacto}>
          <MessageCircle className="text-exito" /> WhatsApp
        </Button>
      </div>
    </div>
  );
}
