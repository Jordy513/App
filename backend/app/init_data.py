"""
Script para inicializar la base de datos con datos de ejemplo
"""
from app.database import SessionLocal, engine, Base
from app import models
from app.generadores import GeneradorPatrones
from datetime import datetime
import numpy as np

def init_demo_data():
    """Crear datos de demostración"""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        # Verificar si ya hay datos
        if db.query(models.Ubicacion).count() > 0:
            print("Ya existen datos en la base de datos. Omitiendo inicialización.")
            return
        
        # Crear ubicaciones de ejemplo
        ubicaciones_demo = [
            {
                "nombre": "Casa Individual Promedio",
                "tipo": "vivienda_promedio",
                "lat": 18.4861,
                "lon": -69.9312,
                "direccion": "Santo Domingo, República Dominicana"
            },
            {
                "nombre": "Casa Individual Grande",
                "tipo": "vivienda_grande",
                "lat": 18.4900,
                "lon": -69.9300,
                "direccion": "Santo Domingo, República Dominicana"
            },
            {
                "nombre": "Complejo Residencial",
                "tipo": "residencial",
                "lat": 18.4850,
                "lon": -69.9320,
                "direccion": "Santo Domingo, República Dominicana"
            },
            {
                "nombre": "Centro Comercial Plaza",
                "tipo": "comercial",
                "lat": 18.4800,
                "lon": -69.9400,
                "direccion": "Av. Winston Churchill, Santo Domingo"
            },
            {
                "nombre": "Fábrica Industrial",
                "tipo": "industrial",
                "lat": 18.5000,
                "lon": -69.9200,
                "direccion": "Zona Industrial, Santo Domingo"
            },
            {
                "nombre": "Hotel Caribe",
                "tipo": "hotel",
                "lat": 18.4700,
                "lon": -69.9500,
                "direccion": "Malecón, Santo Domingo"
            }
        ]
        
        ubicaciones_creadas = []
        for ubi_data in ubicaciones_demo:
            ubicacion = models.Ubicacion(**ubi_data)
            db.add(ubicacion)
            db.flush()
            ubicaciones_creadas.append(ubicacion)
        
        db.commit()
        
        # Crear sesiones con datos simulados para cada ubicación
        for ubicacion in ubicaciones_creadas:
            # Crear sesión
            sesion = models.Sesion(
                ubicacion_id=ubicacion.id,
                nombre=f"Análisis {datetime.now().strftime('%Y-%m')}",
                descripcion=f"Datos de consumo para {ubicacion.nombre}"
            )
            db.add(sesion)
            db.flush()
            
            # Generar datos según el tipo
            tiempos, consumos = GeneradorPatrones.generar(ubicacion.tipo, horas=24, intervalo=0.5)
            
            # Crear lecturas
            for t, c in zip(tiempos, consumos):
                lectura = models.Lectura(
                    sesion_id=sesion.id,
                    tiempo_horas=t,
                    consumo_litros=c,
                    origen="simulacion"
                )
                db.add(lectura)
            
            # Actualizar sesión
            sesion.total_lecturas = len(tiempos)
            sesion.consumo_total = float(np.trapz(consumos, tiempos))
        
        db.commit()
        print(f"✅ Datos de demostración creados:")
        print(f"   - {len(ubicaciones_creadas)} ubicaciones")
        print(f"   - {len(ubicaciones_creadas)} sesiones")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error al crear datos: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    init_demo_data()

