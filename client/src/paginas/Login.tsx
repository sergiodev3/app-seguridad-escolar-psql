// client/src/paginas/Login.tsx — iniciar sesión
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleAlert, Loader2, LogIn } from 'lucide-react';
import { api, textoDeError } from '@/lib/api';
import { guardarSesion } from '@/lib/sesion';
import type { Sesion } from '@/lib/tipos';
import { PlantillaAcceso } from '@/componentes/PlantillaAcceso';
import { InstalarApp } from '@/componentes/InstalarApp';
import { Campo } from '@/componentes/Campo';
import { InputPassword } from '@/componentes/InputPassword';
import { Alert, AlertDescription } from '@/componentes/ui/alert';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Input } from '@/componentes/ui/input';

export function Login() {
  const navegar = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento: FormEvent<HTMLFormElement>) {   // Observer: React nos avisa del submit
    evento.preventDefault();                                     // evita que la página se recargue
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    setError(null);
    setEnviando(true);
    try {
      guardarSesion(await api<Sesion>('/auth/login', { metodo: 'POST', datos }));
      navegar('/inicio', { replace: true });   // replace: el login no queda en el historial
    } catch (e) {
      setError(textoDeError(e));
      setEnviando(false);
    }
  }

  return (
    <PlantillaAcceso>
      <Card className="shadow-2xl shadow-black/30 [--card-spacing:--spacing(6)]">
        <CardHeader>
          <CardTitle className="text-xl font-extrabold">Iniciar sesión</CardTitle>
          <CardDescription>Entra con tu matrícula del plantel.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={entrar} className="grid gap-4">
            <Campo id="matricula" etiqueta="Matrícula">
              <Input id="matricula" name="matricula" autoComplete="username" required className="h-11" />
            </Campo>
            <Campo id="password" etiqueta="Contraseña">
              <InputPassword id="password" name="password" autoComplete="current-password" required minLength={8} className="h-11" />
            </Campo>
            {error && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" size="xl" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <LogIn />} Entrar
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t py-4 text-sm text-muted-foreground">
          ¿No tienes cuenta?&nbsp;<Link to="/registro" className="font-semibold text-primary hover:underline">Regístrate</Link>
        </CardFooter>
      </Card>
      <InstalarApp className="mt-4" />
    </PlantillaAcceso>
  );
}
