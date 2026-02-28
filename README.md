# Planet Express Shipping Tracker

Aplicación full-stack para el rastreo y gestión de paquetería intergaláctica de Planet Express. Permite a clientes crear solicitudes de envío, a agentes procesarlas y asignar rutas/precios, y al administrador tener control total del sistema.

## Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Backend:** FastAPI (Python 3.11+)
- **Base de datos:** PostgreSQL (Docker)
- **Autenticación:** Sistema propio (JWT + bcrypt)

## Requisitos previos

- Node.js 18+
- Python 3.11+
- Docker (para PostgreSQL)

## Cómo ejecutar el proyecto

### 1. Base de datos

Desde la raíz del proyecto:

```bash
docker compose up -d
```

Esto levanta PostgreSQL (puerto 5433 en el host si el 5432 está ocupado; usuario `planetexpress`, contraseña `planetexpress`, BD `planet_express`). Ajusta `DATABASE_URL` en `backend/.env` si usas otro puerto.

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env    # Linux/Mac — luego editar .env (DATABASE_URL, opcional OPENAI_API_KEY)
python -m scripts.seed_data
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- API: http://127.0.0.1:8000  
- Documentación: http://127.0.0.1:8000/api/docs  

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173  

## Usuarios semilla (Futurama)

| Personaje           | Email                      | Rol      | Contraseña   |
|--------------------|----------------------------|----------|--------------|
| Hubert Farnsworth  | farnsworth@planetexpress.com | admin    | Admin123!    |
| Turanga Leela      | leela@planetexpress.com    | agent    | Agent123!    |
| Philip J. Fry      | fry@customer.com           | customer | Customer123! |
| Amy Wong           | amy@customer.com           | customer | Customer123! |
| Bender             | bender@planetexpress.com   | agent    | Bender123!   |

## Flujo de prueba

1. Iniciar sesión como **Fry** (customer) → crear una solicitud de envío en "Nueva solicitud".
2. Cerrar sesión e iniciar como **Leela** (agent) → en "Procesar" ver la solicitud pendiente, asignar ruta y precio, marcar como listo para transporte.
3. Iniciar como **Farnsworth** (admin) → ver Dashboard con contadores, gestionar usuarios en "Usuarios", y forzar cambios de estado en cualquier solicitud.

## Estructura del repositorio

```
PlanetExpress/
├── backend/          # FastAPI
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   └── dependencies/
│   ├── scripts/
│   │   └── seed_data.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/         # React + Vite
│   └── src/
├── docker-compose.yml
└── README.md
```

## Variables de entorno (backend)

Ver `backend/.env.example`. Las necesarias son:

- `DATABASE_URL`: conexión a PostgreSQL (puerto 5433 si usas el Docker del proyecto)
- `SECRET_KEY`: clave para JWT (en producción usar `openssl rand -hex 32`)
- `OPENAI_API_KEY`: (opcional) para el **Chat AI** con Bender. Sin esta variable el botón de chat sigue visible pero el asistente indicará que no está configurado.

No incluir contraseñas ni API keys en el código ni en el repositorio.

## Extras implementados

### Chat AI (Futurama)
- Botón flotante **"Bender"** en la esquina inferior derecha (visible con sesión iniciada).
- Al abrirlo, un panel de chat con el asistente **Bender** (LangChain + OpenAI), experto en el universo Futurama.
- Requiere `OPENAI_API_KEY` en el `.env` del backend. Se puede usar una clave de cuenta gratuita de OpenAI.

### Diseño responsive
- La app es usable desde **375px**: menú hamburguesa, tarjetas del dashboard en una columna, tablas con scroll horizontal, formularios y botones con tamaño táctil adecuado.

---

## Checklist de entrega (PRD)

- [x] El proyecto corre localmente siguiendo el README.
- [x] `.env.example` documenta todas las variables necesarias.
- [x] Tres roles (admin, agent, customer) y control de acceso en frontend y backend.
- [x] Usuarios semilla: Farnsworth, Leela, Fry, Amy (y Bender); credenciales en esta tabla.
- [x] Flujo: customer crea → agent procesa → dashboard se actualiza.
- [x] API documentada en `/api/docs`; endpoints requeridos implementados.
- [x] Sin credenciales ni API keys en código ni en el repositorio.
- [x] Auth propia: bcrypt, JWT con expiración, refresh token.
- [x] Docker: `docker-compose.yml` funcional (PostgreSQL).
- [x] Chat AI (Bender, LangChain + OpenAI).
- [x] Diseño responsive desde 375px.

*(Opcional: capturas de pantalla o GIF en esta sección.)*
