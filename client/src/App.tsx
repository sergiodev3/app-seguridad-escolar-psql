// client/src/App.tsx — mapa de rutas: qué página se ve en cada dirección
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RutaPrivada } from './componentes/RutaPrivada';
import { Login } from './paginas/Login';
import { Registro } from './paginas/Registro';
import { Inicio } from './paginas/Inicio';
import { Reportar } from './paginas/Reportar';
import { Mapa } from './paginas/Mapa';
import { Grupos } from './paginas/Grupos';
import { Perfil } from './paginas/Perfil';
import { Moderador } from './paginas/Moderador';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        <Route element={<RutaPrivada />}>
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/reportar" element={<Reportar />} />
          <Route path="/mapa" element={<Mapa />} />
          <Route path="/grupos" element={<Grupos />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route element={<RutaPrivada rol="moderador" />}>
          <Route path="/moderador" element={<Moderador />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
