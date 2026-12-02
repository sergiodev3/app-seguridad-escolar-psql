// src/db/init.js — crea las tablas y carga datos iniciales (npm run db:init)
// Se puede ejecutar varias veces: no duplica ni borra datos
import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import pool from './conexion.js';

// La contraseña del moderador NUNCA va escrita en el código (el repositorio es público):
// viene de la variable MODERADOR_PASSWORD. Se revisa ANTES de tocar la base, para no dejarla a medias.
const passwordModerador = process.env.MODERADOR_PASSWORD;
const EJEMPLO = 'cambia-esta-contraseña';   // el valor de .env.example es público: nunca sirve
if (!passwordModerador || passwordModerador.length < 8 || passwordModerador === EJEMPLO) {
  console.error(
    'Falta MODERADOR_PASSWORD (mínimo 8 caracteres y distinta al ejemplo de .env.example).\n' +
    '  En local: agrégala a tu archivo .env\n' +
    '  En Railway: agrégala en las variables del servicio de la API\n' +
    'No se hizo ningún cambio en la base de datos.'
  );
  process.exit(1);
}

const esquema = readFileSync(new URL('./esquema.sql', import.meta.url), 'utf8');
await pool.query(esquema);

// Configuración inicial (ON CONFLICT DO NOTHING: si ya existe, no la toca)
const sqlConfig = 'INSERT INTO configuracion (clave, valor) VALUES ($1, $2) ON CONFLICT (clave) DO NOTHING';
await pool.query(sqlConfig, ['codigo_registro', process.env.CODIGO_REGISTRO ?? 'CAMBIAME']);
await pool.query(sqlConfig, ['telefono_policia', process.env.TELEFONO_POLICIA ?? '0000000000']);

// Puntos de encuentro iniciales (RN-13): solo lugares públicos cerca del plantel, nunca domicilios.
// Coordenadas reales del plantel; deben coincidir con PLANTEL en client/src/lib/config.ts
const PUNTOS = [
  ['Puerta principal', 'Frente a la caseta de prefectura', 25.78781491610922, -100.32952964247849],
  ['Parada puerta entrada', 'Parada de camión', 25.787789717553988, -100.32935950109582],
  ['Parada tienda materiales', 'Parada de camión', 25.791985723866624, -100.32840466551404],
  ['Parada Citadina', 'Parada de camión', 25.792740709469378, -100.32973097293406],
  ['Parada Mi Tienda', 'Parada de camión', 25.793371379324952, -100.33485117917378],
  ['Parada Tienda Bara', 'Parada de camión', 25.7830008076123, -100.33028798768962]
];
const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM puntos_encuentro');
if (rows[0].n === 0) {
  const sqlPunto = 'INSERT INTO puntos_encuentro (nombre, descripcion, lat, lng) VALUES ($1, $2, $3, $4)';
  for (const punto of PUNTOS) await pool.query(sqlPunto, punto);
}

// Moderador inicial. Si ya existe, se actualiza su contraseña con la de MODERADOR_PASSWORD:
// así, para cambiarla basta con cambiar la variable y volver a correr npm run db:init.
// WHERE rol = 'moderador': nunca toca a un alumno que se haya registrado con esa matrícula.
// (xmax = 0) es un truco de PostgreSQL para saber si la fila se insertó (true) o se actualizó (false)
const { rows: moderador } = await pool.query(
  `INSERT INTO usuarios (nombre, matricula, grupo_escolar, password_hash, rol)
   VALUES ($1, $2, $3, $4, 'moderador')
   ON CONFLICT (matricula) DO UPDATE SET password_hash = EXCLUDED.password_hash
   WHERE usuarios.rol = 'moderador'
   RETURNING (xmax = 0) AS creado`,
  ['Docente moderador', 'moderador', 'DOCENTE', bcrypt.hashSync(passwordModerador, 10)]
);
if (moderador.length === 0) console.warn('Aviso: la matrícula "moderador" la tiene un alumno; no se modificó.');
else console.log(moderador[0].creado ? 'Moderador creado' : 'Contraseña del moderador actualizada');

console.log('Base de datos lista');
await pool.end();   // cierra las conexiones para que el script termine
