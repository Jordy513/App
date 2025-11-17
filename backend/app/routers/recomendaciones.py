"""
Router para recomendaciones con IA
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import os
try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

from app.database import get_db
from app import models, schemas
from app.analizador import AnalizadorAvanzado

router = APIRouter()

class RecomendacionRequest(BaseModel):
    sesion_id: int
    usar_ia: bool = True

class RecomendacionResponse(BaseModel):
    recomendaciones: list
    resumen: str
    fuente: str

def generar_recomendaciones_basicas(analisis: dict, estadisticas: dict, tipo_ubicacion: str) -> list:
    """Generar recomendaciones básicas sin IA"""
    recomendaciones = []
    
    consumo_promedio = estadisticas.get("media", 0)
    consumo_max = estadisticas.get("max", 0)
    consumo_min = estadisticas.get("min", 0)
    desviacion = estadisticas.get("std", 0)
    
    # Recomendaciones basadas en estadísticas
    if consumo_promedio > 50:
        recomendaciones.append({
            "tipo": "Alto consumo",
            "titulo": "Consumo promedio elevado",
            "descripcion": f"El consumo promedio de {consumo_promedio:.2f} L/h es alto. Considera revisar fugas y optimizar horarios de uso.",
            "prioridad": "alta"
        })
    
    if desviacion > consumo_promedio * 0.5:
        recomendaciones.append({
            "tipo": "Variabilidad",
            "titulo": "Alta variabilidad en el consumo",
            "descripcion": "Hay mucha variación en el consumo. Identifica los picos y distribuye mejor el uso a lo largo del día.",
            "prioridad": "media"
        })
    
    if consumo_max > consumo_promedio * 2:
        recomendaciones.append({
            "tipo": "Picos",
            "titulo": "Picos de consumo muy altos",
            "descripcion": f"El consumo máximo ({consumo_max:.2f} L/h) es {consumo_max/consumo_promedio:.1f}x el promedio. Considera implementar sistemas de almacenamiento.",
            "prioridad": "alta"
        })
    
    # Recomendaciones por tipo de ubicación
    if tipo_ubicacion == "vivienda_promedio":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización vivienda promedio",
            "descripcion": "Instala dispositivos de bajo flujo en grifos y duchas, repara fugas inmediatamente y considera sistemas de recolección de agua de lluvia.",
            "prioridad": "media"
        })
    elif tipo_ubicacion == "vivienda_grande":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización vivienda grande",
            "descripcion": "Instala sistemas de riego eficientes, dispositivos de bajo flujo y considera sistemas de recirculación para piscinas o jacuzzis.",
            "prioridad": "media"
        })
    elif tipo_ubicacion == "residencial":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización complejo residencial",
            "descripcion": "Instala dispositivos de bajo flujo en áreas comunes, repara fugas inmediatamente, programa el riego para horas de menor demanda y considera sistemas centralizados de monitoreo.",
            "prioridad": "media"
        })
    elif tipo_ubicacion == "comercial":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización comercial",
            "descripcion": "Implementa sistemas de recirculación, monitorea el consumo en horas pico y considera sistemas de recuperación de agua.",
            "prioridad": "media"
        })
    elif tipo_ubicacion == "industrial":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización industrial",
            "descripcion": "Evalúa procesos de reciclaje de agua, implementa sistemas de monitoreo en tiempo real y optimiza ciclos de producción.",
            "prioridad": "alta"
        })
    elif tipo_ubicacion == "hotel":
        recomendaciones.append({
            "tipo": "Optimización",
            "titulo": "Optimización hotelera",
            "descripcion": "Implementa programas de reutilización de toallas, sistemas de bajo flujo en habitaciones y monitorea el consumo por huésped.",
            "prioridad": "media"
        })
    
    return recomendaciones

async def obtener_recomendaciones_ia(analisis: dict, estadisticas: dict, tipo_ubicacion: str) -> Optional[str]:
    """Obtener recomendaciones usando IA (OpenAI o similar)"""
    if not HAS_REQUESTS:
        return None
        
    api_key = os.getenv("OPENAI_API_KEY")
    
    if not api_key:
        return None
    
    try:
        prompt = f"""Eres un experto en gestión de recursos hídricos. Analiza estos datos de consumo de agua y proporciona recomendaciones específicas y accionables.

Tipo de ubicación: {tipo_ubicacion}
Consumo promedio: {estadisticas.get('media', 0):.2f} L/h
Consumo máximo: {estadisticas.get('max', 0):.2f} L/h
Consumo mínimo: {estadisticas.get('min', 0):.2f} L/h
Desviación estándar: {estadisticas.get('std', 0):.2f}
Consumo total: {analisis.get('consumo_numerico', 0):.2f} L

Proporciona 3-5 recomendaciones específicas, prácticas y priorizadas para mejorar la eficiencia del consumo de agua. Responde en español, formato claro y conciso."""

        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "gpt-3.5-turbo",
                "messages": [
                    {"role": "system", "content": "Eres un experto en gestión de recursos hídricos."},
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": 500,
                "temperature": 0.7
            },
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            return data["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"Error al obtener recomendaciones de IA: {e}")
    
    return None

@router.post("/recomendaciones", response_model=RecomendacionResponse)
async def obtener_recomendaciones(
    request: RecomendacionRequest,
    db: Session = Depends(get_db)
):
    """Obtener recomendaciones para una sesión"""
    # Obtener sesión
    sesion = db.query(models.Sesion).filter(models.Sesion.id == request.sesion_id).first()
    if not sesion:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    
    # Obtener ubicación
    ubicacion = db.query(models.Ubicacion).filter(models.Ubicacion.id == sesion.ubicacion_id).first()
    if not ubicacion:
        raise HTTPException(status_code=404, detail="Ubicación no encontrada")
    
    # Obtener lecturas
    lecturas = db.query(models.Lectura).filter(
        models.Lectura.sesion_id == request.sesion_id
    ).order_by(models.Lectura.tiempo_horas).all()
    
    if len(lecturas) < 3:
        raise HTTPException(status_code=400, detail="Se necesitan al menos 3 lecturas")
    
    # Realizar análisis si no existe
    tiempos = [l.tiempo_horas for l in lecturas]
    consumos = [l.consumo_litros for l in lecturas]
    analizador = AnalizadorAvanzado(tiempos, consumos)
    analisis_dict = analizador.obtener_resultado_completo()
    estadisticas = analisis_dict["estadisticas"]
    
    # Generar recomendaciones básicas
    recomendaciones = generar_recomendaciones_basicas(analisis_dict, estadisticas, ubicacion.tipo)
    
    # Intentar obtener recomendaciones de IA si está habilitado
    resumen_ia = None
    fuente = "análisis básico"
    
    if request.usar_ia:
        resumen_ia = await obtener_recomendaciones_ia(analisis_dict, estadisticas, ubicacion.tipo)
        if resumen_ia:
            fuente = "IA (OpenAI)"
            recomendaciones.append({
                "tipo": "IA",
                "titulo": "Recomendaciones avanzadas",
                "descripcion": resumen_ia,
                "prioridad": "alta"
            })
    
    resumen = f"Análisis de consumo para {ubicacion.nombre}. Consumo promedio: {estadisticas['media']:.2f} L/h, Total: {analisis_dict['consumo_numerico']:.2f} L."
    
    return RecomendacionResponse(
        recomendaciones=recomendaciones,
        resumen=resumen,
        fuente=fuente
    )

