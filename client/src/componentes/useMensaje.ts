// client/src/componentes/useMensaje.ts — hook: guarda el mensaje actual y expone una función para cambiarlo
import { useState } from 'react';

export interface EstadoMensaje {
  texto: string;
  esError: boolean;
}

export function useMensaje() {
  const [mensaje, setMensaje] = useState<EstadoMensaje | null>(null);
  const mostrar = (texto: string, esError = false) => setMensaje({ texto, esError });
  return { mensaje, mostrar };
}
