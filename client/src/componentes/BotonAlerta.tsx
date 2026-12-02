// client/src/componentes/BotonAlerta.tsx — Módulo 2: botón de alerta
import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { obtenerUbicacion } from '../lib/ubicacion';
import type { Contacto } from '../lib/tipos';

const TIEMPO_MS = 2000;   // RN-08: mantener presionado 2 segundos

export function BotonAlerta() {
  const [telefono, setTelefono] = useState<string | null>(null);
  const [presionando, setPresionando] = useState(false);
  const [estado, setEstado] = useState<string | null>(null);
  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => {
    api<{ telefono: string }>('/config/policia').then((r) => setTelefono(r.telefono));
    return () => clearTimeout(temporizador.current);      // al salir de la página, no dejar nada pendiente
  }, []);

  async function dispararAlerta() {
    setEstado('Abriendo llamada a la policía municipal...');
    const ubicacion = await obtenerUbicacion();
    // Registrar la alerta NO debe impedir la llamada: si falla, se llama igual
    api('/alertas', { metodo: 'POST', datos: ubicacion ?? {} }).catch(() => {});
    location.href = `tel:${telefono}`;
  }

  const empezar = () => {
    if (!telefono) return;                                // aún no llega el número
    setPresionando(true);
    temporizador.current = window.setTimeout(dispararAlerta, TIEMPO_MS);
  };
  const cancelar = () => {
    clearTimeout(temporizador.current);
    setPresionando(false);
  };

  async function avisarContacto() {
    const [contacto] = await api<Contacto[]>('/contactos');
    if (!contacto) return alert('Primero agrega un contacto en "Mis contactos"');
    const ubicacion = await obtenerUbicacion();
    const liga = ubicacion ? ` Mi ubicación: https://maps.google.com/?q=${ubicacion.lat},${ubicacion.lng}` : '';
    const texto = encodeURIComponent(`Necesito ayuda, estoy cerca de la escuela.${liga}`);
    location.href = `https://wa.me/52${contacto.telefono}?text=${texto}`;
  }

  // La barra crece con una transición CSS mientras se mantiene presionado
  const estiloBarra = presionando
    ? { width: '100%', transition: `width ${TIEMPO_MS}ms linear` }
    : { width: '0', transition: 'none' };

  return (
    <>
      <button
        id="boton-alerta"
        type="button"
        onPointerDown={empezar}
        onPointerUp={cancelar}           // soltó antes de 2 s
        onPointerLeave={cancelar}        // deslizó el dedo fuera
      >
        MANTÉN PRESIONADO 2 s<br />PARA LLAMAR A LA POLICÍA
        <span className="progreso" style={estiloBarra}></span>
      </button>
      {estado && <p className="mensaje">{estado}</p>}
      <p><a href="tel:911">¿No contestan? Llamar al 911</a></p>
      <button className="secundario" type="button" onClick={avisarContacto}>
        Avisar a mi contacto por WhatsApp
      </button>
    </>
  );
}
