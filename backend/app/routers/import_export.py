"""
Router para importación y exportación de datos
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import pandas as pd
import io
from app.database import get_db
from app import models, schemas
from app.generadores import GeneradorPatrones

router = APIRouter()

@router.post("/import/csv")
async def importar_csv(
    sesion_id: int,
    file: UploadFile = File(...),
    tiempo_col: str = "tiempo_horas",
    consumo_col: str = "consumo_litros",
    db: Session = Depends(get_db)
):
    """
    Importar lecturas desde CSV
    
    Args:
        sesion_id: ID de la sesión donde importar
        file: Archivo CSV
        tiempo_col: Nombre de la columna de tiempo
        consumo_col: Nombre de la columna de consumo
    """
    # Verificar sesión
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    # Leer CSV
    contents = await file.read()
    try:
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error al leer CSV: {str(e)}")
    
    # Validar columnas
    if tiempo_col not in df.columns or consumo_col not in df.columns:
        raise HTTPException(
            status_code=400,
            detail=f"Columnas requeridas no encontradas. Columnas disponibles: {list(df.columns)}"
        )
    
    # Crear lecturas
    lecturas_creadas = []
    for _, row in df.iterrows():
        lectura = models.Lectura(
            sesion_id=sesion_id,
            tiempo_horas=float(row[tiempo_col]),
            consumo_litros=float(row[consumo_col]),
            origen="csv"
        )
        db.add(lectura)
        lecturas_creadas.append(lectura)
    
    # Actualizar sesión
    sesion.total_lecturas = len(lecturas_creadas)
    
    db.commit()
    
    return {
        "message": f"{len(lecturas_creadas)} lecturas importadas",
        "lecturas": len(lecturas_creadas)
    }

@router.post("/sesiones/{sesion_id}/simular")
def generar_simulacion(
    sesion_id: int,
    horas: float = 24,
    intervalo: float = 0.5,
    variante: str = "promedio",
    db: Session = Depends(get_db)
):
    """
    Generar simulación automática para una sesión basada en el tipo de ubicación
    
    Args:
        variante: Para residencial: "promedio" o "grande". Para otros tipos se ignora.
    """
    # Obtener sesión y ubicación
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == sesion.ubicacion_id).first()
    if not ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    
    # Generar datos según tipo
    try:
        tiempos, consumos = GeneradorPatrones.generar(ubicacion.tipo, horas, intervalo)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Eliminar lecturas existentes si las hay
    db.query(models.Lectura).filter(models.Lectura.sesion_id == sesion_id).delete()
    
    # Crear nuevas lecturas
    for t, c in zip(tiempos, consumos):
        lectura = models.Lectura(
            sesion_id=sesion_id,
            tiempo_horas=t,
            consumo_litros=c,
            origen="simulacion"
        )
        db.add(lectura)
    
    # Actualizar sesión
    sesion.total_lecturas = len(tiempos)
    
    db.commit()
    
    return {
        "message": f"Simulación generada: {len(tiempos)} lecturas",
        "lecturas": len(tiempos)
    }

