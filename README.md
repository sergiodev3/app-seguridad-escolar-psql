# Seguridad Escolar

Aplicación web para que los alumnos de un plantel **reporten incidentes**, consulten un **mapa de zonas de riesgo**, pidan ayuda con un **botón de alerta** y se organicen para **caminar juntos** a la entrada y a la salida. Un **moderador** (docente) revisa los reportes y atiende las alertas.

Es el proyecto de referencia de la materia de desarrollo de aplicaciones web: el grupo lo construye paso a paso, desde el esquema de la base de datos hasta cada módulo. La [guía de desarrollo](#guía-de-desarrollo-paso-a-paso) al final indica en qué orden se escribe el código.

---

## Inicio rápido

> Requisitos: **Node.js 22+** y **PostgreSQL** (con pgAdmin).

1. Instalar dependencias (servidor y vista React):
   ```bash
   npm install
   npm run client:install
   ```
2. Crear la base de datos `seguridad_escolar` en pgAdmin.
3. Copiar `.env.example` a `.env` y poner la contraseña de PostgreSQL en `DATABASE_URL`.
4. Crear las tablas y los datos iniciales:
   ```bash
   npm run db:init
   ```
5. Levantar la API y la vista, cada una en su terminal:
   ```bash
   npm run dev          # API Express en http://localhost:3000
   npm run client:dev   # Vista React (Vite) en http://localhost:5173
   ```
6. Abrir **http://localhost:5173**.

> Vite reenvía todo lo que empieza con `/api` a Express (`proxy` en `client/vite.config.ts`). Para el navegador es el mismo origen, así que en desarrollo no hace falta CORS.
>
> Para probar la versión compilada sin Vite: `npm run build` y luego `npm start`. Express sirve `client/dist` y la API en **http://localhost:3000**.

| Dato | Valor |
| --- | --- |
| Moderador inicial | matrícula `moderador`, contraseña: el valor de `MODERADOR_PASSWORD` en `.env` |
| Código de registro para alumnos | el valor de `CODIGO_REGISTRO` en `.env` (por defecto `CBT2026`) |
| Documentación interactiva de la API | http://localhost:3000/api-docs (Swagger) |
| Prueba de salud | http://localhost:3000/api/salud |

---

## Stack

| Capa | Tecnología | Para qué se usa |
| --- | --- | --- |
| Vista | React 19 + TypeScript + [Vite](https://vite.dev/) | Componentes con tipos, recarga instantánea y compilación |
| Navegación | React Router | Una ruta por pantalla dentro de una sola página (SPA) |
| Diseño | [shadcn/ui](https://ui.shadcn.com/) + Tailwind CSS v4 + `lucide-react` | Componentes accesibles, tema propio e íconos |
| Mapas | [Leaflet](https://leafletjs.com/) + `react-leaflet` + OpenStreetMap | Mapa de zonas, ubicación del reporte y alertas |
| Servidor | Node.js 22 + Express 5 | API REST y archivos estáticos |
| Base de datos | PostgreSQL + `pg` | Persistencia, llaves foráneas y transacciones |
| Seguridad | `bcryptjs` + `jsonwebtoken` | Contraseñas cifradas y sesión con JWT |
| Documentación | OpenAPI 3 + `swagger-ui-express` | Probar la API desde el navegador |
| Despliegue | Railway (API + BD) y Vercel (vista) | Publicar la app para usarla en celulares |

---

## Arquitectura

El backend sigue el patrón **Rutas → Middlewares → Controladores → Modelos**. Cada capa tiene una sola responsabilidad:

| Capa | Carpeta | Responsabilidad |
| --- | --- | --- |
| Rutas | `src/routes/` | Asocian URL + método HTTP con un controlador |
| Middlewares | `src/middlewares/` | Filtros previos: ¿trae token?, ¿tiene el rol? |
| Controladores | `src/controllers/` | **Reglas de negocio** y códigos de respuesta |
| Modelos | `src/models/` | **Solo SQL**, siempre con parámetros (`$1`, `$2`) |
| Vista | `client/` | App React: páginas, componentes y la función `api()` |

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
    subgraph Navegador
        V["Páginas React<br/>client/src/paginas"] --> JS["client/src/lib/api.ts<br/>fetch + token"]
    end

    subgraph Servidor["Servidor Express (server.js)"]
        R["Rutas<br/>src/routes"] --> M["Middlewares<br/>verificarToken / soloRol"]
        M --> C["Controladores<br/>reglas de negocio"]
        C --> MO["Modelos<br/>consultas SQL"]
        ERR["Middleware de errores"]
    end

    DB[("PostgreSQL")]

    JS -- "HTTP + JSON<br/>Authorization: Bearer" --> R
    MO -- "pool.query" --> DB
    C -. "error" .-> ERR
```

### Cómo viaja una petición protegida

Ejemplo: un alumno inicia sesión y luego consulta sus contactos.

```mermaid
sequenceDiagram
    autonumber
    actor A as Alumno
    participant F as Vista (Login.tsx)
    participant API as Express
    participant MW as verificarToken
    participant DB as PostgreSQL

    A->>F: Escribe matrícula y contraseña
    F->>API: POST /api/auth/login
    API->>DB: SELECT usuario por matrícula
    DB-->>API: fila con password_hash
    API->>API: bcrypt.compareSync()
    API-->>F: { token, usuario }
    F->>F: guardarSesion() en localStorage

    A->>F: Abre "Mis contactos"
    F->>API: GET /api/contactos<br/>Authorization: Bearer token
    API->>MW: ¿token válido?
    alt token inválido o vencido
        MW-->>F: 401 → cerrarSesion()
    else token válido
        MW->>API: req.usuario = { id, rol, nombre }
        API->>DB: SELECT contactos del usuario
        DB-->>API: filas
        API-->>F: 200 [contactos]
    end
```

---

## Patrones de diseño

Un patrón de diseño es una solución probada a un problema que se repite. No es código para copiar, sino una forma de organizarlo. Estos son los cuatro que aparecen en el proyecto.

| Patrón | Idea en una línea | Dónde está |
| --- | --- | --- |
| MVC / arquitectura en capas | Cada capa hace una sola cosa | `src/routes`, `src/controllers`, `src/models`, `client/` |
| Middleware (cadena de responsabilidad) | La petición pasa por filtros en fila | `server.js`, `src/middlewares/auth.js` |
| Observer (eventos) | "Avísame cuando pase algo" | `client/src/paginas/*.tsx`, `client/src/componentes/*.tsx` |
| Repositorio (modelos) | Un solo lugar habla con la base de datos | `src/models/*.model.js` |

### MVC / arquitectura en capas

**Qué es.** Separa la aplicación en capas con responsabilidades distintas: la **Vista** muestra datos, el **Controlador** decide qué hacer con la petición y el **Modelo** obtiene o guarda los datos. Una capa solo habla con la de al lado.

**Analogía.** Un restaurante: el mesero (ruta) toma el pedido, el chef (controlador) decide cómo prepararlo y el almacenista (modelo) trae los ingredientes de la bodega (base de datos). El cliente nunca entra a la bodega.

**En el proyecto.**

| Capa | Archivo de ejemplo |
| --- | --- |
| Vista | `client/src/paginas/Reportar.tsx` |
| Ruta | `src/routes/reportes.routes.js` |
| Controlador | `src/controllers/reportes.controller.js` (valida tipo, franja y ubicación; redondea coordenadas) |
| Modelo | `src/models/reporte.model.js` (solo SQL) |

> Variante del MVC clásico: aquí el controlador no genera HTML, responde **JSON**. La vista es independiente (`client/`) y pide los datos con `fetch` desde `client/src/lib/api.ts`.

### Middleware (cadena de responsabilidad)

**Qué es.** Una petición pasa por una **fila de funciones**. Cada una puede atenderla y responder, o llamar a `next()` para pasarla a la siguiente. Así se agregan filtros sin tocar el controlador.

**Analogía.** Los filtros para entrar a un concierto: primero revisan tu boleto, luego tu credencial de acceso VIP. Si fallas en uno, no llegas al siguiente.

**En el proyecto.**

- `src/middlewares/auth.js`: `verificarToken` (¿trae token válido? → 401) y `soloRol(...)` (¿tiene el rol? → 403).
- `src/routes/reportes.routes.js`: `router.patch('/:id', soloRol('moderador'), C.moderar)` encadena el filtro antes del controlador.
- `server.js`: `express.json()` y `cors()` al inicio, y el **middleware de errores** (4 parámetros) al final de la cadena.

```text
Petición → cors → express.json → verificarToken → soloRol → controlador
                                                              ↓ (error)
                                                   middleware de errores
```

### Observer (eventos)

**Qué es.** Un objeto (el sujeto) avisa a quienes se **suscribieron** cuando ocurre algo. Los suscriptores no preguntan cada segundo "¿ya pasó?"; esperan el aviso.

**Analogía.** Suscribirte a un canal de YouTube: no revisas el canal todo el día, la plataforma te notifica cuando hay un video nuevo.

**En el proyecto** (lado del navegador):

- `componentes/BotonAlerta.tsx`: el botón escucha `onPointerDown`, `onPointerUp` y `onPointerLeave` para saber si se mantuvo presionado 2 segundos.
- `paginas/Reportar.tsx`: `useMapEvents({ click })` (react-leaflet) marca la ubicación al tocar el mapa; el formulario escucha `onSubmit`.
- `paginas/Mapa.tsx`: cada filtro escucha `onChange`; `useEffect(..., [tipo, franja])` vuelve a pedir las zonas cuando cambian.
- También en `Grupos.tsx`, `Moderador.tsx` y `Perfil.tsx`.

> En el servidor no se usa `EventEmitter`; el patrón Observer aparece en la vista.

### Repositorio (modelos)

**Qué es.** Un módulo que **esconde el acceso a datos** detrás de funciones con nombre de negocio (`crear`, `listarAprobados`). El resto del código no sabe que hay SQL ni qué tablas existen.

**Analogía.** El bibliotecario: le pides "un libro de historia" y te lo trae. No necesitas saber en qué estante ni en qué orden están guardados.

**En el proyecto.**

- `src/models/reporte.model.js`: `crear`, `listarAprobados`, `listarPendientes`, `cambiarEstado`.
- Lo mismo en `usuario.model.js`, `contacto.model.js`, `alerta.model.js`, `grupo.model.js` y `config.model.js`.
- Todas usan `pool` de `src/db/conexion.js` y consultas con parámetros (`$1`, `$2`).

El controlador solo llama `Reporte.crear({...})`. Si mañana cambia la base de datos, se reescriben los modelos y los controladores quedan igual.

---

## Base de datos

Ocho tablas. El esquema completo está en [`src/db/esquema.sql`](src/db/esquema.sql).

```mermaid
erDiagram
    usuarios ||--o{ contactos : "tiene (máx. 2)"
    usuarios ||--o{ reportes : "crea"
    usuarios |o--o{ reportes : "modera"
    usuarios ||--o{ alertas : "dispara"
    usuarios ||--o{ grupos : "crea"
    usuarios ||--o{ grupo_integrantes : "se une"
    grupos ||--o{ grupo_integrantes : "tiene"
    puntos_encuentro ||--o{ grupos : "es punto de"

    usuarios {
        int id PK
        varchar nombre
        varchar matricula UK
        varchar grupo_escolar
        text password_hash
        varchar rol "alumno | moderador"
        boolean activo
    }
    contactos {
        int id PK
        int usuario_id FK
        varchar nombre
        varchar telefono
    }
    reportes {
        int id PK
        int usuario_id FK
        varchar tipo
        text descripcion
        date fecha
        varchar franja
        float lat
        float lng
        boolean anonimo
        varchar estado "pendiente | aprobado | rechazado"
        int moderado_por FK
    }
    alertas {
        int id PK
        int usuario_id FK
        float lat
        float lng
        boolean atendida
        timestamptz creada_en
    }
    puntos_encuentro {
        int id PK
        varchar nombre
        text descripcion
        float lat
        float lng
        boolean activo
    }
    grupos {
        int id PK
        int creador_id FK
        int punto_id FK
        varchar ruta
        date fecha
        varchar franja
        int cupo "2 a 10"
    }
    grupo_integrantes {
        int grupo_id PK, FK
        int usuario_id PK, FK
        timestamptz unido_en
    }
    configuracion {
        varchar clave PK
        text valor
    }
```

`configuracion` guarda pares clave-valor (`codigo_registro`, `telefono_policia`) y no se relaciona con otras tablas.

---

## Usuarios y roles

La columna `usuarios.rol` solo admite dos valores (`CHECK (rol IN ('alumno','moderador'))`):

- **Alumno**: se crea desde la página `/registro` con el código del plantel (RN-01). Todo registro nace como `alumno`.
- **Moderador**: no se registra desde la app; `src/db/init.js` crea la cuenta inicial con matrícula `moderador` y la contraseña de `MODERADOR_PASSWORD`. Para cambiarla: cambiar la variable y volver a correr `npm run db:init`.

El moderador también tiene sesión, así que puede usar todo lo que usa un alumno **más** sus funciones propias. Las rutas exclusivas están protegidas en el servidor con `soloRol('moderador')`, y la ruta `/moderador` con `<RutaPrivada rol="moderador" />`.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
    AL(["👤 Alumno"])
    MO(["🛡️ Moderador"])

    subgraph SES["Cualquier usuario con sesión (verificarToken)"]
        direction TB
        S1["Ver su perfil y<br/>gestionar contactos (máx. 2)"]
        S2["Crear reportes<br/>(opcionalmente anónimos)"]
        S3["Ver el mapa de<br/>reportes aprobados"]
        S4["Activar el botón de alerta<br/>y llamar a la policía"]
        S5["Crear, unirse o salir de<br/>grupos de Caminemos juntos"]
    end

    subgraph MOD["Solo moderador (soloRol('moderador'))"]
        direction TB
        M1["Revisar reportes pendientes<br/>y aprobar o rechazar"]
        M2["Ver alertas de hoy y<br/>marcarlas como atendidas"]
        M3["Cambiar el teléfono<br/>de la policía"]
    end

    AL --> SES
    MO --> SES
    MO --> MOD
```

| Acción | Alumno | Moderador | Ruta |
| --- | :---: | :---: | --- |
| Registrarse en la app | ✅ | ❌ (lo crea `init.js`) | `POST /api/auth/registro` |
| Iniciar sesión y ver sus datos | ✅ | ✅ | `/api/auth/login`, `/api/auth/yo` |
| Gestionar contactos de confianza | ✅ | ✅ | `/api/contactos` |
| Crear un reporte | ✅ | ✅ | `POST /api/reportes` |
| Ver el mapa de reportes aprobados | ✅ | ✅ | `GET /api/reportes` |
| Aprobar o rechazar reportes | ❌ | ✅ | `/api/reportes/pendientes`, `PATCH /api/reportes/:id` |
| Enviar una alerta | ✅ | ✅ | `POST /api/alertas` |
| Ver y atender alertas | ❌ | ✅ | `GET /api/alertas`, `PATCH /api/alertas/:id` |
| Consultar el teléfono de la policía | ✅ | ✅ | `GET /api/config/policia` |
| Cambiar el teléfono de la policía | ❌ | ✅ | `PUT /api/config/policia` |
| Crear, unirse o salir de grupos | ✅ | ✅ | `/api/grupos`, `/api/puntos` |
| Entrar a `/moderador` | ❌ (redirige a `/inicio`) | ✅ | — |

> Aunque el moderador apruebe reportes, en un reporte anónimo **nunca** ve al autor (RN-07).

---

## Módulos

| Módulo | Qué hace | Pantallas | API |
| --- | --- | --- | --- |
| **Base: usuarios** | Registro con código del plantel, login con JWT, roles y contactos de confianza | `Login`, `Registro`, `Inicio`, `Perfil` | `/api/auth`, `/api/contactos` |
| **1. Reportes y mapa** | El alumno reporta un incidente, el moderador lo aprueba y aparece como zona aproximada en el mapa | `Reportar`, `Mapa`, `Moderador` | `/api/reportes` |
| **2. Botón de alerta** | Mantener 2 s registra la alerta con ubicación y llama a la policía municipal; opción de avisar por WhatsApp | `Inicio` (`BotonAlerta`), `Moderador` | `/api/alertas`, `/api/config` |
| **3. Caminemos juntos** | Grupos del día para llegar o salir acompañados desde un punto de encuentro | `Grupos` | `/api/grupos`, `/api/puntos` |

### Ciclo de vida de un reporte

```mermaid
stateDiagram-v2
    [*] --> pendiente: el alumno envía el reporte (RN-04)
    pendiente --> aprobado: el moderador aprueba
    pendiente --> rechazado: el moderador rechaza
    aprobado --> [*]: aparece en el mapa (RN-05, RN-06)
    rechazado --> [*]: nunca se publica
```

### Reportar un incidente

Vista: `client/src/paginas/Reportar.tsx`. Servidor: `reportes.controller.js → crear`.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
    A([El alumno abre /reportar]) --> S{¿Tiene sesión?}
    S -- No --> LOG([Redirige a /])
    S -- Sí --> F["Llena tipo, descripción,<br/>fecha, franja y anónimo"]
    F --> U{"¿Cómo marca<br/>la ubicación?"}
    U -- Toca el mapa --> M["Coloca el marcador"]
    U -- Botón GPS --> G{¿El GPS responde?}
    G -- Sí --> M
    G -- No --> AV["Aviso: toca el mapa<br/>para marcarla"] --> U
    M --> E["Presiona Enviar"]
    E --> V{¿Hay ubicación<br/>marcada?}
    V -- No --> EV["Mensaje: marca en el mapa<br/>dónde ocurrió"] --> U
    V -- Sí --> P["POST /api/reportes"]
    P --> T{¿Token válido?}
    T -- No --> E401["401"]
    T -- Sí --> C{"¿tipo, franja, descripción<br/>y fecha válidos?"}
    C -- No --> E400a["400 Revisa los campos"]
    C -- Sí --> L{"¿lat y lng<br/>son números?"}
    L -- No --> E400b["400 Falta la ubicación"]
    L -- Sí --> I["INSERT en reportes<br/>estado = pendiente (RN-04)"]
    I --> OK(["201 → Gracias, un moderador<br/>lo revisará antes del mapa"])
    E400a & E400b & E401 --> ERR(["Se muestra el error<br/>en el formulario"])
```

### Moderar un reporte

Vista: `client/src/paginas/Moderador.tsx`. Servidor: `reportes.controller.js → pendientes / moderar`.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
    A([El moderador abre /moderador]) --> R{¿Rol moderador?}
    R -- No --> IN([Redirige a /inicio])
    R -- Sí --> P["GET /api/reportes/pendientes<br/>(soloRol)"]
    P --> AN{¿El reporte<br/>es anónimo?}
    AN -- Sí --> SN["Se muestra SIN autor (RN-07)"]
    AN -- No --> CN["Se muestra con nombre<br/>y grupo escolar"]
    SN & CN --> D{"Decisión del<br/>moderador"}
    D -- Aprobar --> PA["PATCH /api/reportes/:id<br/>{ estado: aprobado }"]
    D -- Rechazar --> PR["PATCH /api/reportes/:id<br/>{ estado: rechazado }"]
    PA & PR --> V{"¿estado válido?"}
    V -- No --> E400["400"]
    V -- Sí --> X{¿Existe el reporte?}
    X -- No --> E404["404 Reporte no encontrado"]
    X -- Sí --> UP["UPDATE estado y moderado_por"]
    UP --> Q{¿Aprobado?}
    Q -- Sí --> MAP(["Aparece en el mapa con<br/>coordenadas redondeadas (RN-05, RN-06)"])
    Q -- No --> NO(["Nunca se publica"])
```

### Botón de alerta

Vista: `client/src/paginas/Inicio.tsx` + `client/src/componentes/BotonAlerta.tsx`. Servidor: `alertas.controller.js`.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
    I([El alumno abre /inicio]) --> TEL["GET /api/config/policia<br/>(obtiene el teléfono)"]
    TEL --> B([Presiona el botón de alerta])
    B --> T{"¿Lo mantiene<br/>2 segundos?"}
    T -- "No, lo soltó o deslizó<br/>el dedo fuera" --> X([Se cancela, RN-08])
    T -- Sí --> U["Pide la ubicación<br/>(máximo 4 s de espera)"]
    U --> UB{¿Hay permiso<br/>y señal?}
    UB -- Sí --> CON["Con lat y lng"]
    UB -- No --> SIN["Sin ubicación"]
    CON & SIN --> P["POST /api/alertas<br/>(si falla, no detiene la llamada)"]
    CON & SIN --> L(["Abre tel: con el número<br/>de la policía municipal"])
    P --> MOD["La alerta aparece en el<br/>panel del moderador (alertas de hoy)"]
    MOD --> AT(["El moderador la marca como atendida<br/>PATCH /api/alertas/:id"])

    I --> W([Presiona Avisar a mi contacto])
    W --> C{¿Tiene un contacto<br/>registrado?}
    C -- No --> AV(["Aviso: primero agrega un contacto"])
    C -- Sí --> WA(["Abre WhatsApp con el mensaje<br/>y la liga de ubicación si la hay"])
```

### Unirse a un grupo (transacción)

Vista: `client/src/paginas/Grupos.tsx`. Servidor: `grupos.controller.js → unirse` y `grupo.model.js`.

`grupo.model.js` usa `BEGIN ... FOR UPDATE ... COMMIT` para que, si dos alumnos se unen al mismo tiempo al último lugar, solo entre uno.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
    V([El alumno abre /grupos]) --> LG["GET /api/grupos<br/>(solo los de hoy, RN-12)"]
    LG --> BT{"¿Qué botón<br/>ve en la tarjeta?"}
    BT -- Ya es integrante --> SAL(["Salir del grupo<br/>DELETE /api/grupos/:id/unirse"])
    BT -- Grupo lleno --> NB(["Sin botón"])
    BT -- Hay lugar --> A["Unirme<br/>POST /api/grupos/:id/unirse"]
    A --> B["BEGIN<br/>SELECT cupo ... FOR UPDATE"]
    B --> C{¿Existe y es de hoy?}
    C -- No --> E1["ROLLBACK → 404<br/>no existe o ya caducó"]
    C -- Sí --> D{¿Ya es integrante?}
    D -- Sí --> E2["ROLLBACK → 409 (RN-11)"]
    D -- No --> F{¿Hay cupo?}
    F -- No --> E3["ROLLBACK → 409 lleno (RN-10)"]
    F -- Sí --> G["INSERT integrante<br/>COMMIT → 201"]
    G --> OK(["Te uniste al grupo:<br/>se recarga la lista"])
    E1 & E2 & E3 --> ERR(["Se muestra el error<br/>y se recarga la lista"])
```

---

## Reglas de negocio

Las reglas viven en los **controladores**. La validación en la vista solo ayuda al usuario: la protección real siempre está en el servidor.

| # | Regla | Dónde se aplica | Si no se cumple |
| --- | --- | --- | --- |
| RN-01 | Solo se registra quien tenga el código de registro vigente | `auth.controller.js` | 403 |
| RN-02 | La matrícula es única | `auth.controller.js` + `UNIQUE` | 409 |
| RN-03 | Contraseña de mínimo 8 caracteres, guardada solo cifrada | `auth.controller.js` | 400 |
| RN-04 | Todo reporte nace `pendiente`; solo el moderador lo aprueba o rechaza | `reportes.controller.js` + `soloRol` | 403 |
| RN-05 | El mapa solo muestra reportes `aprobados` | `reporte.model.js` | — |
| RN-06 | Coordenadas públicas redondeadas a 3 decimales (≈ 100 m) | `reportes.controller.js` | — |
| RN-07 | En un reporte anónimo nunca se devuelve el autor, ni al moderador | `reportes.controller.js` | — |
| RN-08 | La alerta se confirma manteniendo el botón 2 segundos | `client/src/componentes/BotonAlerta.tsx` | Se cancela |
| RN-09 | El teléfono de la policía solo lo cambia el moderador | `config.controller.js` | 403 |
| RN-10 | Cupo de 2 a 10; nadie se une a un grupo lleno | `grupos.controller.js` + `CHECK` + transacción | 409 |
| RN-11 | Nadie está dos veces en el mismo grupo | Llave primaria compuesta | 409 |
| RN-12 | Solo se listan los grupos de hoy | `grupo.model.js` (`CURRENT_DATE`) | — |
| RN-13 | El punto de encuentro se elige de una lista, nunca un domicilio | `grupos.controller.js` | 400 |
| RN-14 | Los integrantes se muestran solo con nombre y grupo escolar | `grupo.model.js` | — |

---

## API

Todas las rutas, salvo registro, login y salud, requieren el encabezado `Authorization: Bearer <token>`. El detalle de cada una está en `/api-docs`.

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api/salud` | Público | Comprueba servidor y base de datos |
| POST | `/api/auth/registro` | Público | Crea una cuenta de alumno |
| POST | `/api/auth/login` | Público | Devuelve token y usuario |
| GET | `/api/auth/yo` | Sesión | Datos del usuario actual |
| GET · POST | `/api/contactos` | Sesión | Listar o agregar contactos (máx. 2) |
| DELETE | `/api/contactos/:id` | Sesión | Eliminar un contacto propio |
| POST | `/api/reportes` | Sesión | Crear un reporte |
| GET | `/api/reportes?tipo=&franja=` | Sesión | Reportes aprobados, con filtros |
| GET | `/api/reportes/pendientes` | Moderador | Reportes por revisar |
| PATCH | `/api/reportes/:id` | Moderador | Aprobar o rechazar |
| POST | `/api/alertas` | Sesión | Registrar una alerta |
| GET | `/api/alertas` | Moderador | Alertas de hoy |
| PATCH | `/api/alertas/:id` | Moderador | Marcar como atendida |
| GET | `/api/config/policia` | Sesión | Teléfono de la policía |
| PUT | `/api/config/policia` | Moderador | Cambiar el teléfono |
| GET | `/api/puntos` | Sesión | Puntos de encuentro activos |
| GET · POST | `/api/grupos` | Sesión | Grupos de hoy / crear grupo |
| POST · DELETE | `/api/grupos/:id/unirse` | Sesión | Unirse o salir de un grupo |

---

## Estructura del proyecto

```text
seguridad-escolar/
├── server.js                 # Punto de entrada: middlewares, rutas, Swagger, errores
├── .env.example              # Plantilla de variables de entorno
├── docs/
│   ├── openapi.yaml          # Contrato de la API (Swagger)
│   └── Guia_Docente_...md    # Guía docente completa
├── src/
│   ├── db/
│   │   ├── esquema.sql       # Tablas
│   │   ├── conexion.js       # Pool de conexiones a PostgreSQL
│   │   └── init.js           # Crea tablas y datos iniciales
│   ├── middlewares/auth.js   # verificarToken y soloRol
│   ├── models/               # SQL por entidad
│   ├── controllers/          # Reglas de negocio
│   └── routes/               # URL → controlador
└── client/                   # Vista: React + TypeScript + Vite
    ├── index.html            # Única página HTML: React se monta en <div id="root">
    ├── vite.config.ts        # Tailwind, alias @ → src y proxy /api → Express
    ├── components.json       # Configuración de shadcn/ui (dónde copia los componentes)
    ├── vercel.json           # Toda ruta → index.html (React Router decide)
    └── src/
        ├── main.tsx          # Punto de entrada
        ├── App.tsx           # Rutas y carga diferida (lazy) de cada pantalla
        ├── estilos.css       # Tailwind + tema: colores, tipografía y radios de la app
        ├── lib/
        │   ├── config.ts     # Dirección de la API (VITE_API_URL) y coordenadas del plantel
        │   ├── api.ts        # fetch con token, un solo lugar
        │   ├── sesion.ts     # Guardar/leer sesión en localStorage
        │   ├── tipos.ts      # Tipos de los datos que devuelve la API
        │   ├── formato.ts    # Etiquetas, colores por tipo, hora, iniciales
        │   ├── ubicacion.ts  # GPS con límite de 4 s
        │   └── utils.ts      # cn(): une clases de Tailwind sin conflictos
        ├── componentes/
        │   ├── ui/           # Componentes de shadcn/ui (Button, Card, Tabs...): código nuestro, editable
        │   └── *.tsx         # Piezas de la app: PlantillaApp (encabezado + menú inferior),
        │                     # PlantillaAcceso, BotonAlerta, MapaBase, OpcionesChip, RutaPrivada...
        └── paginas/          # Una por pantalla: Login, Registro, Inicio, Reportar,
                              # Mapa, Grupos, Perfil, Moderador
```

### Diseño de la vista (shadcn/ui)

[shadcn/ui](https://ui.shadcn.com/) **no se instala como librería**: su CLI copia el código de cada componente a `client/src/componentes/ui/`. Desde ese momento el archivo es del proyecto y se puede modificar; por ejemplo, a `button.tsx` se le agregó el tamaño `xl` (48 px de alto, cómodo para el dedo).

| Pieza | Para qué |
| --- | --- |
| Tailwind CSS v4 | Estilos con clases (`bg-primary rounded-xl px-4`) |
| Radix UI | Comportamiento accesible de diálogos, selects y pestañas (teclado, foco, lectores de pantalla) |
| Variables CSS en `estilos.css` | El tema: cambiar `--primary` cambia el color de toda la app |
| `lucide-react` | Íconos |
| `sonner` | Avisos flotantes (*toasts*) en lugar de `alert()` |

Agregar un componente nuevo:

```bash
cd client
npx shadcn@latest add dialog     # queda en src/componentes/ui/dialog.tsx
```

### Instalar en el celular (PWA)

La vista es una **PWA** (*Progressive Web App*): se instala desde el navegador y se abre como una app, con su ícono y sin la barra del navegador. No pasa por Play Store ni App Store.

| Celular | Cómo se instala |
| --- | --- |
| Android (Chrome) | Aparece el aviso **"Instala Seguridad Escolar"** con el botón **Instalar app** (también en el menú ⋮ → *Instalar app*) |
| iPhone / iPad (Safari) | **Compartir** → **Agregar a inicio**. Apple no permite un botón propio: la app muestra esos pasos |

Requisitos: debe abrirse por **HTTPS** (Vercel ya lo da; en la computadora `localhost` también cuenta) y desde la **versión compilada**. En `npm run client:dev` el *service worker* está apagado a propósito, para que no guarde versiones viejas mientras se programa.

| Pieza | Archivo | Para qué |
| --- | --- | --- |
| Manifiesto | `client/vite.config.ts` → `VitePWA({ manifest })` | Nombre, ícono, colores y que abra en `/inicio` sin barra del navegador |
| *Service worker* | lo genera `vite-plugin-pwa` (`dist/sw.js`) | Guarda los archivos de la app para que abra rápido. **Nunca** guarda `/api`: los datos siempre se piden al servidor |
| Íconos | `client/public/logo.svg` → `npm run iconos` | Genera los PNG para Android (incluido *maskable*) e iOS |
| Aviso de instalación | `componentes/InstalarApp.tsx`, `lib/instalacion.ts` | Botón en Android (evento `beforeinstallprompt`) o pasos en iOS; se oculta si ya está instalada |
| Zonas seguras | clases `env(safe-area-inset-*)` | En iPhone, el encabezado no queda bajo la hora ni el menú sobre la barra de inicio |

Si cambia el logo: editar `client/public/logo.svg`, correr `cd client && npm run iconos` y subir los PNG generados.

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | API Express con recarga automática (puerto 3000) |
| `npm run client:install` | Instala las dependencias de `client/` |
| `npm run client:dev` | Vista React con Vite (puerto 5173, reenvía `/api` a 3000) |
| `npm run build` | Revisa tipos (`tsc`) y compila la vista a `client/dist` |
| `npm start` | API; si existe `client/dist`, también sirve la vista compilada |

### Variables de entorno

| Variable | Ejemplo | Uso |
| --- | --- | --- |
| `PUERTO` | `3000` | Puerto local (Railway usa `PORT`) |
| `DATABASE_URL` | `postgresql://postgres:clave@localhost:5432/seguridad_escolar` | Conexión a PostgreSQL |
| `JWT_SECRETO` | una frase larga | Firma de los tokens |
| `CODIGO_REGISTRO` | `CBT2026` | Código que piden para registrarse |
| `MODERADOR_PASSWORD` | una contraseña de 8+ caracteres | Contraseña del moderador; `db:init` se niega a correr sin ella |
| `TELEFONO_POLICIA` | `8100000000` | Número inicial del botón de alerta |
| `FRONTEND_URL` | `http://localhost:3000` | Orígenes permitidos por CORS (separados por coma) |

> `.env` nunca se sube a Git: contiene contraseñas. Solo se sube `.env.example`.

---

## Despliegue

En local, Vite sirve la vista y le pasa las llamadas `/api` a Express (o, tras `npm run build`, Express sirve ambas desde `http://localhost:3000`). En producción se separan: la **vista compilada** vive en Vercel y la **API con la base de datos** vive en Railway.

### Qué vive en cada plataforma

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
    U["Celular o PC<br/>del alumno"]

    subgraph Vercel["Vercel (sitio estático)"]
        P["client/dist<br/>index.html + assets/"]
    end

    subgraph Railway["Railway"]
        API["Servicio Node<br/>npm start → server.js"]
        DB[("Servicio PostgreSQL")]
    end

    U -- "1. abre la página" --> P
    P -- "2. descarga HTML, CSS y JS" --> U
    U -- "3. fetch a API_URL<br/>(HTTPS + JSON + token)" --> API
    API -- "DATABASE_URL" --> DB
```

| Plataforma | Qué publica | Cómo se configura |
| --- | --- | --- |
| **Vercel** | La vista compilada. *Root Directory*: `client`, *Framework*: Vite (compila con `npm run build`, publica `dist/`). No ejecuta Node en tiempo de uso | Variable `VITE_API_URL` con la URL de Railway |
| **Railway** | La API (`server.js`, `src/`) y la base de datos PostgreSQL | Variables de entorno del servicio; arranca con `npm start` |

El único punto que une ambas partes es `API_URL` en `client/src/lib/config.ts`:

```ts
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';
```

Vite **reemplaza** `import.meta.env.VITE_API_URL` por su valor al compilar: el valor queda escrito dentro del JavaScript que se publica. Por eso solo las variables que empiezan con `VITE_` llegan al navegador, y nunca debe ir ahí un secreto.

> `client/vercel.json` reenvía cualquier ruta (`/mapa`, `/grupos`...) a `index.html`. Sin él, recargar la página en `/mapa` da 404, porque en Vercel no existe un archivo `mapa.html`: la ruta la resuelve React Router.

### Variables de entorno en producción

La API se configura en el panel de **Railway**. La vista solo necesita una variable en **Vercel**:

| Variable | Dónde | Valor | Nota |
| --- | --- | --- | --- |
| `VITE_API_URL` | Vercel | `https://<su-api>.up.railway.app/api` | Pública: queda escrita en el JS compilado. Si se cambia, hay que redesplegar |

| Variable | Dónde | Valor | Nota |
| --- | --- | --- | --- |
| `DATABASE_URL` | Railway | La que genera el servicio PostgreSQL de Railway | Secreta. Se enlaza desde el servicio de la base de datos |
| `JWT_SECRETO` | Railway | Frase larga y aleatoria, distinta a la de local | Secreta. Si se filtra, cualquiera puede fabricar tokens |
| `CODIGO_REGISTRO` | Railway | Código que el docente da al grupo | Semisecreta: solo la conoce el grupo |
| `MODERADOR_PASSWORD` | Railway | Contraseña larga, distinta a la de local | Secreta. Quien la tenga ve nombres de alumnos y ubicaciones de alertas |
| `TELEFONO_POLICIA` | Railway | Número del botón de alerta | Valor inicial; el moderador lo cambia desde la app |
| `FRONTEND_URL` | Railway | `https://<su-app>.vercel.app` | Orígenes permitidos por CORS, separados por coma |
| `PORT` | Railway (automática) | La asigna Railway | No se captura. `server.js` la lee antes que `PUERTO` |

> `PUERTO` solo se usa en local. Los valores reales **nunca** se escriben en el README ni en Git.

### CORS

**Qué es.** Por seguridad, el navegador bloquea que una página llame con `fetch` a un **origen distinto** al suyo (otro dominio, puerto o protocolo), a menos que el servidor responda que ese origen está permitido. A esa regla se le llama CORS (*Cross-Origin Resource Sharing*).

**Por qué aparece en este proyecto.** En local no hay problema: página y API comparten `http://localhost:3000`. En producción son dos orígenes distintos:

| Parte | Origen |
| --- | --- |
| Vista | `https://<su-app>.vercel.app` |
| API | `https://<su-api>.up.railway.app` |

**Analogía.** Un edificio con recepción: la recepcionista (navegador) solo deja pasar a un visitante (la página de Vercel) si el departamento al que va (la API) lo tiene en su lista de invitados (`FRONTEND_URL`).

**Cómo se configuró.** En `server.js`, con el middleware `cors`:

```js
const origenes = (process.env.FRONTEND_URL ?? 'http://localhost:3000').split(',').map((o) => o.trim());
app.use(cors({ origin: origenes }));
```

Como las peticiones llevan `Authorization: Bearer ...` y `Content-Type: application/json`, el navegador primero manda una petición de prueba (`OPTIONS`, llamada *preflight*):

```mermaid
sequenceDiagram
    autonumber
    participant N as Navegador<br/>(página en Vercel)
    participant API as API en Railway

    N->>API: OPTIONS /api/reportes<br/>Origin: https://su-app.vercel.app
    alt el origen está en FRONTEND_URL
        API-->>N: 204 + Access-Control-Allow-Origin
        N->>API: GET /api/reportes<br/>Authorization: Bearer token
        API-->>N: 200 [reportes]
    else el origen no está
        API-->>N: respuesta sin Access-Control-Allow-Origin
        N->>N: bloquea la respuesta<br/>(error de CORS en la consola)
    end
```

**Errores comunes.**

| Síntoma en DevTools | Causa | Solución |
| --- | --- | --- |
| `blocked by CORS policy` | `FRONTEND_URL` no tiene la URL de Vercel | Agregarla en Railway y redesplegar |
| Funciona en un dominio de Vercel y en otro no | Vercel da varias URL (producción y vistas previas) | Agregar todas, separadas por coma |
| Sigue fallando con la URL "correcta" | Barra final (`.../`) o `http` en vez de `https` | El origen debe coincidir exacto: `https://su-app.vercel.app` |

> CORS lo aplica **el navegador**, no el servidor. Herramientas como Postman o `curl` lo ignoran, así que **no** sustituye a `verificarToken` ni a `soloRol`: protege al usuario, no a la API.

---

## Guía de desarrollo paso a paso

Orden recomendado para escribir la app desde cero. Cada paso se apoya en el anterior y termina con una forma de **comprobar** que funciona antes de avanzar.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
    F1["1. Proyecto<br/>y entorno"] --> F2["2. Base<br/>de datos"] --> F3["3. Servidor"] --> F4["4. Usuarios<br/>y seguridad"] --> F5["5. Vista<br/>base"] --> F6["6. Módulo 1<br/>Reportes"] --> F7["7. Módulo 2<br/>Alerta"] --> F8["8. Módulo 3<br/>Grupos"] --> F9["9. Despliegue"]
```

### Fase 1. Proyecto y entorno

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 1 | Crear la carpeta, `npm init -y`, agregar `"type": "module"` y los scripts `dev`, `start`, `db:init` | `package.json` | npm, módulos ES | `npm run` lista los scripts |
| 2 | Instalar dependencias: `npm i express pg bcryptjs jsonwebtoken cors swagger-ui-express yaml` | `package.json`, `package-lock.json` | Dependencias | Existe `node_modules/` |
| 3 | Excluir `node_modules/` y `.env` de Git | `.gitignore` | Secretos fuera del repositorio | `git status` no muestra `.env` |
| 4 | Escribir la plantilla de variables y copiarla a `.env` con valores reales | `.env.example`, `.env` | Variables de entorno | El archivo `.env` existe y no aparece en `git status` |

### Fase 2. Base de datos

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 5 | Crear la base `seguridad_escolar` en pgAdmin | — | Servidor vs. base de datos | Aparece en pgAdmin |
| 6 | Diseñar el diagrama entidad-relación (ver [Base de datos](#base-de-datos)) | — | PK, FK, cardinalidad, tabla intermedia | El diagrama tiene las 8 tablas |
| 7 | Escribir las tablas con `CREATE TABLE IF NOT EXISTS`, `CHECK`, `UNIQUE` y `REFERENCES` | `src/db/esquema.sql` | DDL, restricciones | Se ejecuta en el Query Tool sin errores |
| 8 | Crear el pool de conexiones leyendo `DATABASE_URL` y fijando la zona horaria | `src/db/conexion.js` | Pool de conexiones | Se importa sin errores |
| 9 | Script que ejecuta el esquema y carga configuración, puntos de encuentro y moderador | `src/db/init.js` | Datos semilla, `ON CONFLICT` | `npm run db:init` → "Base de datos lista" |

### Fase 3. Servidor

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 10 | Servidor mínimo: `express.json()`, `cors` y `GET /api/salud` | `server.js` | Middleware, ruta | http://localhost:3000/api/salud → `{ ok: true }` |
| 11 | Middleware de errores al final (409 por `23505`, 400 por JSON inválido, 500 genérico) | `server.js` | Manejo centralizado de errores | Enviar JSON mal escrito → 400 |

### Fase 4. Usuarios y seguridad (Base)

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 12 | Consultas de usuario (`buscarPorMatricula`, `buscarPorId`, `crear`) y de configuración (`leer`, `guardar`) | `src/models/usuario.model.js`, `src/models/config.model.js` | Consultas parametrizadas | — |
| 13 | `registro` (RN-01, RN-02, RN-03) y `login` que firma el JWT | `src/controllers/auth.controller.js` | bcrypt, JWT | — |
| 14 | `verificarToken` y `soloRol(...roles)` | `src/middlewares/auth.js` | Autenticación vs. autorización | — |
| 15 | Rutas de auth y montarlas en `/api/auth`; agregar `GET /yo` protegido | `src/routes/auth.routes.js`, `server.js` | Router | Thunder Client: registro 201, login devuelve token, `/yo` sin token → 401 |
| 16 | Contactos de confianza: modelo, controlador (máx. 2) y rutas | `contacto.model.js`, `contactos.controller.js`, `contactos.routes.js` | CRUD, propiedad del recurso | Un tercer contacto → 409 |
| 17 | Documentar los endpoints y montar Swagger en `/api-docs` | `docs/openapi.yaml`, `server.js` | OpenAPI | `/api-docs` abre y prueba el login |

### Fase 5. Vista base

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 18 | Crear la vista con `npm create vite@latest client -- --template react-ts`; instalar Tailwind, `npx shadcn@latest init` y definir el tema | `client/`, `client/src/estilos.css`, `components.json` | Vite, Tailwind, variables CSS, *mobile first* | Se ve bien en modo celular de DevTools |
| 19 | Dirección de la API, sesión en `localStorage`, función única `api<T>()` con el token y tipos de la API | `client/src/lib/config.ts`, `sesion.ts`, `api.ts`, `tipos.ts`, `client/vite.config.ts` | `fetch`, genéricos de TypeScript, proxy | — |
| 20 | Rutas con React Router y `RutaPrivada`; login, registro y menú de inicio con "Hola, nombre" y cerrar sesión | `App.tsx`, `componentes/RutaPrivada.tsx`, `paginas/Login.tsx`, `Registro.tsx`, `Inicio.tsx` | SPA, `onSubmit`, `FormData` | Registro → inicio sin volver a escribir datos |
| 21 | Perfil con datos del usuario y contactos | `paginas/Perfil.tsx` | `useState`, `useEffect`, React escapa el texto | Agregar y eliminar contactos |

### Fase 6. Módulo 1: Reportes y mapa

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 22 | Modelo de reportes: crear, aprobados con filtros, pendientes, cambiar estado | `src/models/reporte.model.js` | Filtros con parámetros (anti inyección SQL) | — |
| 23 | Controlador (RN-04 a RN-07) y rutas con `soloRol('moderador')` | `reportes.controller.js`, `reportes.routes.js` | Reglas de negocio, privacidad | Alumno en `/pendientes` → 403 |
| 24 | Formulario con ubicación por GPS o tocando el mapa | `paginas/Reportar.tsx`, `componentes/MapaBase.tsx` | react-leaflet, Geolocation API | El reporte queda `pendiente` |
| 25 | Mapa con zonas aprobadas y filtros por tipo y horario | `paginas/Mapa.tsx` | Estado controlado, círculos de 100 m | Aparece tras aprobar |
| 26 | Panel del moderador: sección de reportes pendientes | `paginas/Moderador.tsx` | Roles en la vista | Aprobar/Rechazar los quita de la lista |

### Fase 7. Módulo 2: Botón de alerta

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 27 | Leer y cambiar el teléfono de la policía (RN-09) | `config.controller.js`, `config.routes.js` | Configuración en BD | Alumno con `PUT` → 403 |
| 28 | Modelo, controlador y rutas de alertas (crear, de hoy, atender) | `alerta.model.js`, `alertas.controller.js`, `alertas.routes.js` | `JOIN`, fechas | `POST /api/alertas` → 201 |
| 29 | Botón "mantener 2 s" con barra de progreso, ubicación y `tel:`; aviso por WhatsApp | `componentes/BotonAlerta.tsx`, `lib/ubicacion.ts` | `useRef` para el temporizador, eventos de puntero | Soltar antes de 2 s cancela |
| 30 | Panel del moderador: alertas en mapa, atender y cambiar teléfono | `paginas/Moderador.tsx` | `setInterval` con limpieza en `useEffect` | La alerta aparece y se marca atendida |

### Fase 8. Módulo 3: Caminemos juntos

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 31 | Modelo de grupos: puntos, grupos de hoy con integrantes, crear y unirse con **transacción** | `src/models/grupo.model.js` | `BEGIN/COMMIT/ROLLBACK`, `FOR UPDATE` | — |
| 32 | Controlador (RN-10 a RN-14) y rutas, incluido `/api/puntos` | `grupos.controller.js`, `grupos.routes.js`, `server.js` | Validación de enteros | Unirse a un grupo lleno → 409 |
| 33 | Pantalla para listar, crear, unirse y salir | `paginas/Grupos.tsx` | Render condicional | El contador `n/cupo` se actualiza |

### Fase 9. Despliegue

| Paso | Qué hacer | Archivos | Concepto clave | Cómo comprobarlo |
| --- | --- | --- | --- | --- |
| 34 | Subir el repositorio a GitHub | — | Control de versiones | El repo no contiene `.env` |
| 35 | API y PostgreSQL en Railway; variables de entorno; `npm run db:init` | Variables en Railway | PaaS, variables en producción | `https://<api>.up.railway.app/api/salud` responde |
| 36 | Publicar `client/` en Vercel con `VITE_API_URL` = URL de Railway | `client/vercel.json`, variable en Vercel | Frontend y backend separados | La app abre en un celular |
| 37 | Copiar la URL de Vercel a `FRONTEND_URL` en Railway | Variables en Railway | CORS | Sin errores de CORS en DevTools |

---

## Seguridad y privacidad

La app guarda datos de menores: nombres, matrículas, ubicaciones e incidentes. Por eso la seguridad no es un extra, es parte del diseño desde la base de datos.

### Contraseñas: se guarda un hash, nunca la contraseña

**Qué es.** Un *hash* es el resultado de pasar la contraseña por una función de **un solo sentido**: de `micontraseña` se obtiene `$2b$10$Xk...`, pero del hash no se puede regresar a la contraseña. `bcrypt` además agrega una **sal** (texto aleatorio) a cada contraseña, así dos alumnos con la misma contraseña tienen hashes distintos.

**Analogía.** Una licuadora: de una fresa sale un licuado, pero del licuado no puedes reconstruir la fresa. Para comprobar que alguien trae la misma fresa, la licúas otra vez y comparas los licuados.

**En el proyecto** (`src/controllers/auth.controller.js`):

```js
// Registro: se guarda solo el hash (10 = costo; más alto, más lento de atacar)
const passwordHash = bcrypt.hashSync(password, 10);

// Login: se vuelve a calcular y se compara; la contraseña original nunca se guarda
bcrypt.compareSync(password, usuario.password_hash)
```

- En la tabla `usuarios` solo existe la columna `password_hash`. Ni el docente puede leer las contraseñas desde pgAdmin.
- El login responde **el mismo mensaje** si la matrícula no existe o si la contraseña está mal (`Matrícula o contraseña incorrectas`). Así nadie puede averiguar qué matrículas están registradas.
- Mínimo 8 caracteres (RN-03).

### JWT: la credencial de la sesión

**Qué es.** Un *JSON Web Token* es un texto con tres partes separadas por puntos: `encabezado.carga.firma`. La **carga** lleva quién es el usuario; la **firma** se calcula con `JWT_SECRETO`, que solo conoce el servidor. Si alguien cambia la carga (por ejemplo `"rol": "moderador"`), la firma ya no coincide y el token se rechaza.

**Analogía.** Una pulsera de un evento: te la ponen en la entrada (login) y después solo la muestras en cada puerta. El guardia no vuelve a pedirte el boleto, solo revisa que la pulsera sea original y no esté vencida.

```mermaid
sequenceDiagram
    autonumber
    participant N as Navegador
    participant API as Express
    participant MW as verificarToken

    N->>API: POST /api/auth/login (matrícula + contraseña)
    API->>API: bcrypt.compareSync()
    API->>API: jwt.sign({ id, rol, nombre }, JWT_SECRETO, 8h)
    API-->>N: { token }
    N->>N: localStorage.setItem('token')

    N->>API: GET /api/contactos<br/>Authorization: Bearer token
    API->>MW: jwt.verify(token, JWT_SECRETO)
    alt firma válida y no vencido
        MW->>API: req.usuario = { id, rol, nombre }
        API-->>N: 200
    else alterado o vencido
        MW-->>N: 401 → cerrarSesion()
    end
```

| Dónde | Qué hace |
| --- | --- |
| `auth.controller.js` → `login` | Firma el token con `{ id, rol, nombre }` y caduca en `8h` (una jornada) |
| `client/src/lib/sesion.ts` | Lo guarda en `localStorage` |
| `client/src/lib/api.ts` | Lo manda en cada petición: `Authorization: Bearer <token>` |
| `src/middlewares/auth.js` → `verificarToken` | Lo verifica y llena `req.usuario` |

> El JWT está **firmado, no cifrado**: cualquiera puede leer su carga pegándolo en jwt.io. Por eso solo lleva `id`, `rol` y `nombre`, nunca contraseñas ni datos sensibles.

### Roles: autenticación vs. autorización

- **Autenticación**: ¿quién eres? → `verificarToken` (401 si no hay sesión válida).
- **Autorización**: ¿qué puedes hacer? → `soloRol('moderador')` (403 si no tienes el rol).

El rol sale de `req.usuario.rol`, que viene **del token firmado**, no de algo que mande el navegador. Las rutas exclusivas del moderador:

| Ruta | Archivo |
| --- | --- |
| `GET /api/reportes/pendientes`, `PATCH /api/reportes/:id` | `src/routes/reportes.routes.js` |
| `GET /api/alertas`, `PATCH /api/alertas/:id` | `src/routes/alertas.routes.js` |
| `PUT /api/config/policia` | `src/routes/config.routes.js` |

> `<RutaPrivada rol="moderador" />` en `client/src/componentes/RutaPrivada.tsx` solo redirige para que la vista sea cómoda. **No protege nada**: cualquiera puede llamar a la API con Postman. La protección real es `soloRol` en el servidor. Ver también [Usuarios y roles](#usuarios-y-roles).

### Secretos en variables de entorno

**Por qué.** El código se sube a GitHub y lo puede leer cualquiera. Si `JWT_SECRETO` estuviera escrito en `server.js`, cualquiera podría **fabricar un token de moderador**. Si `DATABASE_URL` estuviera en el código, cualquiera podría entrar a la base de datos.

**Analogía.** El plano de una casa puede ser público; la llave no. El código es el plano, las variables de entorno son la llave.

| Regla | Cómo se cumple |
| --- | --- |
| Los secretos no están en el código | `process.env.JWT_SECRETO`, `process.env.DATABASE_URL` |
| `.env` nunca se sube | Está en `.gitignore`; solo se sube `.env.example` con valores de ejemplo |
| Local y producción usan secretos distintos | `.env` en la PC; variables en el panel de Railway |
| Ninguna contraseña en el código | La del moderador viene de `MODERADOR_PASSWORD`; `init.js` no corre sin ella |

> Si un secreto llega a subirse a GitHub, borrarlo en un commit nuevo **no basta**: queda en el historial. Hay que cambiarlo (rotarlo) de inmediato.

Detalle completo de cada variable en [Variables de entorno](#variables-de-entorno) y [Variables de entorno en producción](#variables-de-entorno-en-producción).

### Privacidad: ni ubicaciones exactas ni autores de reportes anónimos

**Por qué.** Un reporte dice "aquí pasó algo". Si el mapa mostrara el punto exacto y el nombre de quien reportó, se podría deducir **dónde vive** o **por dónde camina** un alumno, y la persona agresora podría saber quién la denunció. Eso pone en riesgo justo a quien la app quiere proteger.

**Ubicación redondeada (RN-06).** `src/controllers/reportes.controller.js` redondea las coordenadas públicas a 3 decimales, aproximadamente 100 m:

```js
const redondear = (n) => Math.round(n * 1000) / 1000;   // 25.686614 → 25.687
```

El mapa muestra **la zona** de riesgo, que es lo útil para cuidarse, sin señalar una casa en particular.

**Reportes anónimos (RN-07).** Cuando el alumno marca "anónimo", el moderador recibe el reporte **sin** `autor`, `grupo_escolar` ni `usuario_id`:

```js
// reportes.controller.js → pendientes
r.anonimo ? r : { ...r, autor, grupo_escolar }
```

| Quién | Qué ve de un reporte anónimo |
| --- | --- |
| Público (mapa) | Tipo, fecha, franja y zona aproximada. Nunca autor ni descripción |
| Moderador | Tipo, descripción y ubicación para decidir si lo aprueba. Nunca el autor |
| Base de datos | Guarda `usuario_id` para evitar abuso; solo accesible para quien administra el servidor |

**Otros datos que se cuidan.**

- **Caminemos juntos**: los integrantes se ven solo con nombre y grupo escolar, sin teléfonos (RN-14); el punto de encuentro sale de una lista, nunca un domicilio (RN-13).
- **Mapa**: solo muestra reportes `aprobados` (RN-05), así un reporte falso no aparece hasta que el moderador lo revisa.

### Resumen para revisar en clase

- **Contraseñas:** solo hash con `bcrypt`. Ni el docente puede leerlas desde pgAdmin.
- **Sesión:** JWT firmado con `JWT_SECRETO`, caduca en 8 h; la carga no lleva datos sensibles.
- **Autorización en el servidor:** ocultar un botón no protege nada. `soloRol('moderador')` sí.
- **Secretos:** en variables de entorno, nunca en Git.
- **Inyección SQL:** todas las consultas usan parámetros (`$1`). Nunca se pega texto del usuario en el SQL.
- **XSS:** la vista pinta los datos del usuario con `textContent` y nunca con `innerHTML`.
- **Privacidad:** coordenadas redondeadas, reportes anónimos sin autor y grupos sin teléfonos.
