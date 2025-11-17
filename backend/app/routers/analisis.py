"""
Router para análisis matemático
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.analizador import AnalizadorAvanzado

router = APIRouter()

@router.post("/{sesion_id}", response_model=schemas.AnalisisResult)
def analizar_sesion(sesion_id: int, grado: int = 2, usar_piecewise: bool = True, db: Session = Depends(get_db)):
    """
    Realizar análisis completo de una sesión
    
    Args:
        sesion_id: ID de la sesión a analizar
        grado: Grado del polinomio (default: 2 = cuadrático)
        usar_piecewise: Si True, también calcula función por partes (default: True)
    """
    # Obtener sesión
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    # Obtener lecturas
    lecturas = db.query(models.Lectura).filter(models.Lectura.sesion_id == sesion_id).order_by(models.Lectura.tiempo_horas).all()
    
    if len(lecturas) < 3:
        raise HTTPException(status_code=400, detail="Se necesitan al menos 3 lecturas para el análisis")
    
    # Extraer datos
    tiempos = [l.tiempo_horas for l in lecturas]
    consumos = [l.consumo_litros for l in lecturas]
    
    # Realizar análisis - SIEMPRE calcular polinomio simple primero
    analizador = AnalizadorAvanzado(
        tiempos,
        consumos,
        grado=grado,
        usar_piecewise=usar_piecewise
    )
    
    # Verificar que se calcularon los coeficientes
    if analizador.coeficientes is None:
        raise HTTPException(status_code=500, detail="Error al calcular la función ajustada. Verifique que hay suficientes datos.") 

    resultado_dict = analizador.obtener_resultado_completo()
    
    # Calcular consumo total numérico
    consumo_total = analizador.consumo_total_numerico()
    
    # Actualizar sesión con resultados - Asegurar que los coeficientes estén presentes
    ajuste_guardar = resultado_dict["ajuste"].copy()
    if not ajuste_guardar.get("coef") or len(ajuste_guardar["coef"]) == 0:
        # Si no hay coeficientes, recalcular solo el polinomio simple
        analizador_simple = AnalizadorAvanzado(tiempos, consumos, grado=grado, usar_piecewise=False)
        if analizador_simple.coeficientes is not None:
            ajuste_guardar["coef"] = analizador_simple.coeficientes.tolist()
            ajuste_guardar["r2"] = float(analizador_simple.r_squared)
    
    sesion.ajuste_json = ajuste_guardar
    sesion.consumo_total = consumo_total
    sesion.meta_info = resultado_dict["estadisticas"]
    sesion.total_lecturas = len(lecturas)
    
    db.commit()
    
    # Construir respuesta
    resultado = schemas.AnalisisResult(
        sesion_id=sesion_id,
        ajuste=schemas.AjusteResult(**resultado_dict["ajuste"]),
        maximo=schemas.ExtremoResult(**resultado_dict["maximo"]) if resultado_dict["maximo"] else None,
        minimo=schemas.ExtremoResult(**resultado_dict["minimo"]) if resultado_dict["minimo"] else None,
        consumo_numerico=resultado_dict["consumo_numerico"],
        integral_analitica=resultado_dict["integral_analitica"],
        estadisticas=schemas.EstadisticasResult(**resultado_dict["estadisticas"])
    )
    
    return resultado

@router.get("/{sesion_id}/result", response_model=schemas.AnalisisResult)
def obtener_resultado_analisis(sesion_id: int, db: Session = Depends(get_db)):
    """Obtener resultado de análisis previamente calculado"""
    sesion = db.query(models.Sesion).filter(models.Sesion.id == sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    if not sesion.ajuste_json:
        raise HTTPException(status_code=400, detail="La sesión no ha sido analizada aún")
    
    # Reconstruir resultado desde JSON guardado
    ajuste = sesion.ajuste_json
    metadata = sesion.meta_info or {}
    
    resultado = schemas.AnalisisResult(
        sesion_id=sesion_id,
        ajuste=schemas.AjusteResult(**ajuste),
        maximo=None,  # Se puede recalcular si es necesario
        minimo=None,
        consumo_numerico=sesion.consumo_total,
        integral_analitica=None,
        estadisticas=schemas.EstadisticasResult(**metadata)
    )
    
    return resultado

