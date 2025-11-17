"""
Router para inicialización de datos de ejemplo
"""
from fastapi import APIRouter, HTTPException
from app.init_data import init_demo_data
from app.database import SessionLocal
from app import models

router = APIRouter()

@router.post("/init-demo")
def inicializar_datos_demo():
    """Inicializar datos de demostración"""
    try:
        db = SessionLocal()
        try:
            # Verificar si ya hay datos
            if db.query(models.Ubicacion).count() > 0:
                return {
                    "message": "Ya existen datos en la base de datos",
                    "ubicaciones": db.query(models.Ubicacion).count(),
                    "ya_existian": True
                }
        finally:
            db.close()
        
        # Crear datos
        init_demo_data()
        
        # Verificar que se crearon
        db = SessionLocal()
        try:
            ubicaciones_count = db.query(models.Ubicacion).count()
            sesiones_count = db.query(models.Sesion).count()
        finally:
            db.close()
        
        return {
            "message": "Datos de demostración creados exitosamente",
            "ubicaciones": ubicaciones_count,
            "sesiones": sesiones_count,
            "ya_existian": False
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al crear datos: {str(e)}")

