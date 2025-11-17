"""
Aqua Analytics Pro - Backend API
Sistema de análisis de consumo de agua con cálculo diferencial e integral
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import ubicaciones, sesiones, lecturas, analisis, import_export, recomendaciones, init

# Crear tablas
Base.metadata.create_all(bind=engine)

# Inicializar datos de ejemplo si la DB está vacía
try:
    from app.init_data import init_demo_data
    init_demo_data()
except Exception as e:
    print(f"Nota: {e}")

app = FastAPI(
    title="Aqua Analytics Pro API",
    description="API para análisis de consumo de agua con cálculo diferencial e integral",
    version="2.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(ubicaciones.router, prefix="/api/ubicaciones", tags=["Ubicaciones"])
app.include_router(sesiones.router, prefix="/api/sesiones", tags=["Sesiones"])
app.include_router(lecturas.router, prefix="/api/lecturas", tags=["Lecturas"])
app.include_router(analisis.router, prefix="/api/analizar", tags=["Análisis"])
app.include_router(import_export.router, prefix="/api", tags=["Import/Export"])
app.include_router(recomendaciones.router, prefix="/api", tags=["Recomendaciones"])
app.include_router(init.router, prefix="/api", tags=["Inicialización"])

@app.get("/")
async def root():
    return {
        "message": "Aqua Analytics Pro API",
        "version": "2.0.0",
        "status": "running"
    }

@app.get("/api/health")
async def health():
    return {"status": "healthy"}
