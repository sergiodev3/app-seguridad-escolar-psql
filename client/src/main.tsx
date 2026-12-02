// client/src/main.tsx — punto de entrada: monta <App /> dentro de <div id="root">
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './estilos.css';
import './lib/instalacion';     // escucha "beforeinstallprompt" lo antes posible (Android puede avisar muy pronto)
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
