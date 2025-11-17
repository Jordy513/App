"""
Router para gestión de sesiones
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.SesionResponse])
def obtener_sesiones(
    ubicacion_id: Optional[int] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Obtener sesiones, opcionalmente filtradas por ubicación"""
    query = db.query(models.Sesion)
    
    if ubicacion_id:
        query = query.filter(models.Sesion.ubicacion_id == ubicacion_id)
    
    sesiones = query.offset(skip).limit(limit).all()
    return sesiones

@router.get("/{sesion_id}", response_model=schemas.SesionResponse)
def obtener_sesion(sesion_id: int, db: Session = Depends(get_db)):
    """Obtener una sesión por ID"""
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    return sesion

@router.post("/", response_model=schemas.SesionResponse)
def crear_sesion(sesion: schemas.SesionCreate, db: Session = Depends(get_db)):
    """Crear nueva sesión"""
    # Verificar que la ubicación existe
    ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == sesion.ubicacion_id).first()
    if not ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    
    db_sesion = models.Sesion(**sesion.dict())
    db.add(db_sesion)
    db.commit()
    db.refresh(db_sesion)
    return db_sesion

@router.delete("/{sesion_id}")
def eliminar_sesion(sesion_id: int, db: Session = Depends(get_db)):
    """Eliminar sesión"""
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    db.delete(sesion)
    db.commit()
    return {"message": "Sesión eliminada"}

