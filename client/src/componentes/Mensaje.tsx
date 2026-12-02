// client/src/componentes/Mensaje.tsx — aviso de éxito o error debajo de un formulario
import type { EstadoMensaje } from './useMensaje';

// React escapa el texto automáticamente: un "<script>" se muestra, no se ejecuta
export function Mensaje({ mensaje }: { mensaje: EstadoMensaje | null }) {
  if (!mensaje) return null;
  return <p className={mensaje.esError ? 'mensaje error' : 'mensaje'}>{mensaje.texto}</p>;
}
