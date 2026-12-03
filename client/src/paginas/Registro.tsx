// client/src/paginas/Registro.tsx — crear cuenta
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleAlert, Loader2, UserPlus } from 'lucide-react';
import { api, textoDeError } from '@/lib/api';
import { guardarSesion } from '@/lib/sesion';
import type { Sesion } from '@/lib/tipos';
import { PlantillaAcceso } from '@/componentes/PlantillaAcceso';
import { Campo } from '@/componentes/Campo';
import { InputPassword } from '@/componentes/InputPassword';
import { Alert, AlertDescription } from '@/componentes/ui/alert';
import { Button } from '@/componentes/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/componentes/ui/card';
import { Input } from '@/componentes/ui/input';

export function Registro() {
  const navegar = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function registrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const { confirmar, ...datos } = Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>;
    setError(null);

    // Validación en el cliente: ayuda al usuario, pero la REAL está en el servidor (RN-03)
    if (datos.password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres');
    if (datos.password !== confirmar) return setError('Las contraseñas no coinciden');

    setEnviando(true);
    try {
      await api('/auth/registro', { metodo: 'POST', datos });
      // Cuenta creada: iniciamos sesión de una vez para no pedir los datos otra vez
      const sesion = await api<Sesion>('/auth/login', {
        metodo: 'POST',
        datos: { matricula: datos.matricula, password: datos.password }
      });
      guardarSesion(sesion);
      navegar('/inicio', { replace: true });   // replace: el registro no queda en el historial
    } catch (e) {
      setError(textoDeError(e));
      setEnviando(false);
    }
  }

  return (
    <PlantillaAcceso>
      <Card className="shadow-2xl shadow-black/30 [--card-spacing:--spacing(6)]">
        <CardHeader>
          <CardTitle className="text-xl font-extrabold">Crear cuenta</CardTitle>
          <CardDescription>Necesitas el código que te dio tu docente.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={registrar} className="grid gap-4">
            <Campo id="nombre" etiqueta="Nombre completo">
              <Input id="nombre" name="nombre" autoComplete="name" required className="h-11" />
            </Campo>
            <div className="grid grid-cols-[1fr_7rem] gap-3">
              <Campo id="matricula" etiqueta="Matrícula">
                <Input id="matricula" name="matricula" autoComplete="username" required className="h-11" />
              </Campo>
              <Campo id="grupoEscolar" etiqueta="Grupo">
                <Input id="grupoEscolar" name="grupoEscolar" placeholder="3A" required className="h-11" />
              </Campo>
            </div>
            <Campo id="password" etiqueta="Contraseña" ayuda="Mínimo 8 caracteres.">
              <InputPassword id="password" name="password" autoComplete="new-password" required minLength={8} className="h-11" />
            </Campo>
            <Campo id="confirmar" etiqueta="Confirma tu contraseña">
              <InputPassword id="confirmar" name="confirmar" autoComplete="new-password" required minLength={8} className="h-11" />
            </Campo>
            <Campo id="codigo" etiqueta="Código de registro del plantel">
              <Input id="codigo" name="codigo" required className="h-11 font-mono tracking-widest" />
            </Campo>
            {error && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" size="xl" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <UserPlus />} Crear cuenta
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t py-4 text-sm text-muted-foreground">
          ¿Ya tienes cuenta?&nbsp;<Link to="/" className="font-semibold text-primary hover:underline">Inicia sesión</Link>
        </CardFooter>
      </Card>
    </PlantillaAcceso>
  );
}
