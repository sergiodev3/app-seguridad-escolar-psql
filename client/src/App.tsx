// client/src/App.tsx — mapa de rutas: qué página se ve en cada dirección
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Cargando } from '@/componentes/Cargando';
import { RutaPrivada } from '@/componentes/RutaPrivada';
import { RutaPublica } from '@/componentes/RutaPublica';
import { PlantillaApp } from '@/componentes/PlantillaApp';
import { Toaster } from '@/componentes/ui/sonner';
import { Login } from '@/paginas/Login';
import { Registro } from '@/paginas/Registro';

// Carga diferida: el código de cada pantalla privada (y Leaflet) se descarga solo cuando se visita.
// lazy() espera un "export default"; nuestras páginas usan exportaciones con nombre, por eso el .then
const Inicio = lazy(() => import('@/paginas/Inicio').then((m) => ({ default: m.Inicio })));
const Reportar = lazy(() => import('@/paginas/Reportar').then((m) => ({ default: m.Reportar })));
const Mapa = lazy(() => import('@/paginas/Mapa').then((m) => ({ default: m.Mapa })));
const Grupos = lazy(() => import('@/paginas/Grupos').then((m) => ({ default: m.Grupos })));
const Perfil = lazy(() => import('@/paginas/Perfil').then((m) => ({ default: m.Perfil })));
const Moderador = lazy(() => import('@/paginas/Moderador').then((m) => ({ default: m.Moderador })));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Cargando />}>
        <Routes>
          {/* Rutas sin sesión: si ya hay sesión, el guardia manda a /inicio */}
          <Route element={<RutaPublica />}>
            <Route path="/" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
          </Route>

          {/* Rutas con sesión: primero el guardia, luego la plantilla (encabezado + menú), luego la página */}
          <Route element={<RutaPrivada />}>
            <Route element={<PlantillaApp />}>
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/reportar" element={<Reportar />} />
              <Route path="/mapa" element={<Mapa />} />
              <Route path="/grupos" element={<Grupos />} />
              <Route path="/perfil" element={<Perfil />} />
            </Route>
          </Route>

          <Route element={<RutaPrivada rol="moderador" />}>
            <Route element={<PlantillaApp />}>
              <Route path="/moderador" element={<Moderador />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}
