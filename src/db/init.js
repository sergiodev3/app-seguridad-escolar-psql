// src/db/init.js — crea las tablas y carga datos iniciales (npm run db:init)
// Se puede ejecutar varias veces: no duplica ni borra datos
import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import pool from './conexion.js';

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

// Moderador inicial
await pool.query(
  `INSERT INTO usuarios (nombre, matricula, grupo_escolar, password_hash, rol)
   VALUES ($1, $2, $3, $4, 'moderador')
   ON CONFLICT (matricula) DO NOTHING`,
  ['Docente moderador', 'moderador', 'DOCENTE', bcrypt.hashSync('moderador123', 10)]
);

console.log('Base de datos lista');
await pool.end();   // cierra las conexiones para que el script termine
