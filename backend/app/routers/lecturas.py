"""
Router para gestión de lecturas
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.routers.sesiones import obtener_sesion

router = APIRouter()

@router.get("/sesion/{sesion_id}", response_model=List[schemas.LecturaResponse])
def obtener_lecturas(sesion_id: int, db: Session = Depends(get_db)):
    """Obtener todas las lecturas de una sesión"""
    # Verificar que la sesión existe
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    lecturas = db.query(models.Lectura).filter(models.Lectura.sesion_id == sesion_id).order_by(models.Lectura.tiempo_horas).all()
    return lecturas

@router.post("/sesion/{sesion_id}", response_model=List[schemas.LecturaResponse])
def crear_lecturas(
    sesion_id: int,
    lecturas_bulk: schemas.LecturasBulkCreate,
    db: Session = Depends(get_db)
):
    """Crear múltiples lecturas para una sesión"""
    # Verificar que la sesión existe
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    # Crear lecturas
    db_lecturas = []
    for lectura_data in lecturas_bulk.lecturas:
        db_lectura = models.Lectura(
            sesion_id=sesion_id,
            **lectura_data.dict()
        )
        db.add(db_lectura)
        db_lecturas.append(db_lectura)
    
    # Actualizar contador de sesión
    sesion.total_lecturas = db.query(models.Lectura).filter(
        models.Lectura.sesion_id == sesion_id
    ).count()

    
    db.commit()
    
    # Refrescar objetos
    for lectura in db_lecturas:
        db.refresh(lectura)
    
    return db_lecturas

@router.delete("/{lectura_id}")
def eliminar_lectura(lectura_id: int, db: Session = Depends(get_db)):
    """Eliminar una lectura"""
    lectura = db.query(models.Lectura).filter(models.Lectura.id == lectura_id).first()
    if not lectura:
        raise HTTPException(status_code=404, detail="Lectura no encontrada")
    
    sesion_id = lectura.sesion_id
    db.delete(lectura)
    
    # Actualizar contador
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if sesion:
        sesion.total_lecturas = db.query(models.Lectura).filter(models.Lectura.sesion_id == sesion_id).count()
    
    db.commit()
    return {"message": "Lectura eliminada"}

