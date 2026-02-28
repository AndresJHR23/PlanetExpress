"""Planet Express Shipping Tracker - API principal."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import engine, Base
from app.routers import auth, users, shipments, dashboard, ai_chat

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Crear tablas al arranque (en producción usar migraciones)."""
    Base.metadata.create_all(bind=engine)
    yield
    # shutdown si hiciera falta
    pass


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API para rastreo y gestión de paquetería intergaláctica de Planet Express.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(users.router, prefix=settings.API_V1_PREFIX)
app.include_router(shipments.router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
app.include_router(ai_chat.router, prefix=settings.API_V1_PREFIX)


@app.get("/")
def root():
    return {"message": "Good news everyone — we have a delivery!", "docs": "/api/docs"}
