# Pulso

Gestión de tickets de soporte: un equipo recibe, asigna y resuelve incidencias con un ciclo de vida controlado, un panel de métricas y una lista filtrable. Proyecto de portfolio de **GenthimDeV**, desarrollado en solitario de punta a punta (diseño, API, frontend, tests y despliegue). Todos los datos son ficticios.

**Demo:** <https://pulso-dsh.pages.dev> · **API:** <https://pulso-api-n2oa.onrender.com/api/v1/health/>

> La API vive en el plan gratuito de Render y se duerme tras un rato de inactividad. La primera visita puede tardar hasta un minuto: la interfaz muestra «Despertando el servidor de demo…» y reintenta sola. En la landing hay dos botones para entrar como **agente** o como **solicitante**, sin registrarse.

![Panel de métricas](docs/screenshots/03-panel.png)

## Qué demuestra

- **API REST con reglas de negocio en el servidor:** máquina de estados de los tickets, permisos por rol y métricas agregadas.
- **Un frontend que solo consume la API:** React + TypeScript estricto, bilingüe (ES/EN), accesible y responsive.
- **Calidad verificable:** 224 tests de backend y 46 de frontend, linters y formato en ambos lados.
- **Despliegue real con servicios gratuitos:** Cloudflare Pages + Render + Neon (Postgres).

## Funcionalidades

| Rol | Qué puede hacer |
|---|---|
| **Solicitante** | Abrir tickets y ver **solo los suyos**; comentar en ellos. |
| **Agente** | Ver todos los tickets, asignarlos, cambiar su estado, comentar y escribir **notas internas** (invisibles para el solicitante). |

Pantallas: landing y login de demo · panel de métricas · lista de tickets (pestañas por estado, búsqueda, filtros, paginación) · detalle con stepper de estados e historial · nuevo ticket · «Asignados a mí» · agentes y carga · informes semanales con exportación a CSV.

| Lista de tickets | Detalle con máquina de estados |
|---|---|
| ![Lista](docs/screenshots/04-tickets.png) | ![Detalle](docs/screenshots/05-detalle.png) |

| Agentes | Informes |
|---|---|
| ![Agentes](docs/screenshots/06-agentes.png) | ![Informes](docs/screenshots/07-informes.png) |

## Arquitectura

```
┌────────────────────┐   HTTPS + JWT    ┌───────────────────────┐   SQL    ┌──────────────┐
│ Frontend (React)   │ ───────────────► │ API (Django + DRF)    │ ───────► │ PostgreSQL   │
│ Cloudflare Pages   │ ◄─────────────── │ Render · gunicorn     │          │ Neon         │
└────────────────────┘      JSON        └───────────────────────┘          └──────────────┘
```

Monorepo con dos carpetas:

- `backend/`: Django 5 + Django REST Framework. Apps `accounts` (usuarios, perfil/rol, JWT), `tickets` (modelos, servicio de transiciones, métricas, seed) y `core` (health).
- `frontend/`: Vite + React + TypeScript, Tailwind CSS, React Router, TanStack Query, Recharts y react-i18next. Gestor: pnpm.
- `render.yaml`: blueprint de la API (build con migraciones y restauración de los datos de demo).

### API (`/api/v1/`)

| Método y ruta | Descripción |
|---|---|
| `POST /auth/token/`, `POST /auth/token/refresh/`, `POST /auth/logout/` | Login JWT, renovación y cierre de sesión |
| `GET /me/` | Usuario actual y rol |
| `GET /tickets/`, `POST /tickets/` | Lista paginada (filtros `status`, `priority`, `assignee`, `search`, orden) y creación |
| `GET /tickets/{code}/` | Detalle con comentarios e historial |
| `POST /tickets/{code}/transition/` | Cambio de estado (solo agentes) |
| `POST /tickets/{code}/assign/`, `POST /tickets/{code}/comments/` | Asignación y comentarios / notas internas |
| `GET /metrics/summary/`, `GET /metrics/reports/` | Métricas del panel e informes semanales |
| `GET /agents/`, `GET /categories/` | Agentes con su carga y categorías |
| `GET /health/` | Estado de la API y de la base de datos |

## Decisiones de diseño

- **La máquina de estados vive en un único servicio** (`tickets/services.py::transition`), no repartida por las vistas. Una transición inválida responde `409` con el código `invalid_transition`, y cada transición válida crea un `TicketEvent` (historial). En la interfaz, los botones inválidos aparecen tachados y explicados.

  | Desde | Puede pasar a |
  |---|---|
  | `open` | `assigned` |
  | `assigned` | `in_progress`, `open` |
  | `in_progress` | `resolved`, `assigned` |
  | `resolved` | `in_progress` (reabrir) |

- **Permisos en dos capas:** clases de permiso de DRF y `get_queryset`. Un solicitante nunca recibe tickets ajenos ni notas internas, aunque adivine el código.
- **Métricas calculadas en la base de datos** con `annotate`/`aggregate` (`Count`, `Avg`, `TruncWeek`), nunca recorriendo tickets en Python.
- **El backend devuelve códigos, no textos:** estados, prioridades y errores viajan como códigos y el frontend los traduce (ES/EN).
- **JWT en lugar de sesiones:** frontend y API están en dominios distintos (`pages.dev` y `onrender.com`) y las cookies entre sitios complican la demo.
- **SQLite en local y en tests, Postgres en producción:** el código es compatible con ambos; Neon se usa con pooler para la app y conexión directa para migraciones.
- **Datos de demo reproducibles:** `seed_demo` (semilla fija, fechas relativas a «ahora») y `reset_demo`, que se ejecuta en cada build de Render para que la demo siempre esté limpia.
- **Estados de interfaz completos:** cargando (esqueletos), vacío, error y «despertando el servidor».
- **Accesibilidad:** contraste AA, navegación por teclado, foco visible, `label` en los campos, color de estado siempre acompañado de texto.

## Cómo ejecutarlo en local

Requisitos: Python 3.12+ y Node con pnpm.

### Backend (desde `backend/`)

```bash
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements-dev.txt   # Linux/macOS: .venv/bin/python
cp .env.example .env                                          # settings.py lo carga solo
.venv/Scripts/python manage.py migrate
.venv/Scripts/python manage.py seed_demo                      # datos ficticios
.venv/Scripts/python manage.py runserver                      # http://localhost:8000
```

### Frontend (desde `frontend/`)

```bash
pnpm install
cp .env.example .env.local     # solo si la API no está en http://localhost:8000
pnpm dev                       # http://localhost:5173
```

Cuentas de demo (creadas por el seed): usuario `agente` o `solicitante`, contraseña `pulso-demo`. También funcionan los botones de la pantalla de login.

## Calidad

```bash
# backend (desde backend/)
.venv/Scripts/python -m pytest          # 224 tests
.venv/Scripts/ruff check .
.venv/Scripts/ruff format --check .

# frontend (desde frontend/)
pnpm test                               # 46 tests (Vitest)
pnpm typecheck && pnpm lint && pnpm format:check
pnpm build
```

Los tests de backend cubren todas las transiciones válidas e inválidas, los permisos por rol y el cálculo de métricas con datos controlados.

## Despliegue

| Pieza | Servicio | Notas |
|---|---|---|
| Frontend | Cloudflare Pages | Build de Vite; `VITE_API_URL` como variable |
| API | Render (plan gratuito) | `render.yaml`; migraciones y `reset_demo` en el build |
| Base de datos | Neon (Postgres) | `sslmode=require`; los secretos solo en los paneles de los hosts |

Limitaciones conocidas de la demo (plan gratuito): arranque en frío de Render, posible suspensión de Neon y, en Render, el límite de intentos de login por IP no se activa porque depende de la cadena de proxies.

## Fuera de alcance

Correo entrante, tiempo real (WebSockets), adjuntos, SSO y multiempresa.
