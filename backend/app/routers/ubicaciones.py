"""
Router para gestión de ubicaciones
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.UbicacionResponse])
def obtener_ubicaciones(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Obtener todas las ubicaciones"""
    ubicaciones = db.query(models.Ubicacion).offset(skip).limit(limit).all()
    return ubicaciones

@router.get("/{ubicacion_id}", response_model=schemas.UbicacionResponse)
def obtener_ubicacion(ubicacion_id: int, db: Session = Depends(get_db)):
    """Obtener una ubicación por ID"""
    ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == ubicacion_id).first()
    if not ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    return ubicacion

@router.post("/", response_model=schemas.UbicacionResponse)
def crear_ubicacion(ubicacion: schemas.UbicacionCreate, db: Session = Depends(get_db)):
    """Crear nueva ubicación"""
    db_ubicacion = models.Ubicacion(**ubicacion.dict())
    db.add(db_ubicacion)
    db.commit()
    db.refresh(db_ubicacion)
    return db_ubicacion

@router.put("/{ubicacion_id}", response_model=schemas.UbicacionResponse)
def actualizar_ubicacion(
    ubicacion_id: int,
    ubicacion: schemas.UbicacionCreate,
    db: Session = Depends(get_db)
):
    """Actualizar ubicación"""
    db_ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == ubicacion_id).first()
    if not db_ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    
    for key, value in ubicacion.dict().items():
        setattr(db_ubicacion, key, value)
    
    db.commit()
    db.refresh(db_ubicacion)
    return db_ubicacion

@router.delete("/{ubicacion_id}")
def eliminar_ubicacion(ubicacion_id: int, db: Session = Depends(get_db)):
    """Eliminar ubicación"""
    db_ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == ubicacion_id).first()
    if not db_ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    
    db.delete(db_ubicacion)
    db.commit()
    return {"message": "Ubicación eliminada"}

