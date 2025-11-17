"""
Schemas Pydantic para validación de datos
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Ubicaciones
class UbicacionBase(BaseModel):
    nombre: str
    tipo: str = Field(..., pattern="^(vivienda_promedio|vivienda_grande|residencial|comercial|industrial|hotel)$")
    lat: Optional[float] = None
    lon: Optional[float] = None
    direccion: Optional[str] = None

class UbicacionCreate(UbicacionBase):
    pass

class UbicacionResponse(UbicacionBase):
    id: int
    creado_at: datetime
    
    class Config:
        from_attributes = True

# Sesiones
class SesionBase(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None

class SesionCreate(SesionBase):
    ubicacion_id: int

class SesionResponse(SesionBase):
    id: int
    ubicacion_id: int
    fecha_creacion: datetime
    total_lecturas: int
    consumo_total: float
    ajuste_json: Optional[Dict[str, Any]] = None
    meta_info: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

# Lecturas
class LecturaBase(BaseModel):
    tiempo_horas: float = Field(..., ge=0)
    consumo_litros: float = Field(..., ge=0)
    origen: str = "manual"

class LecturaCreate(LecturaBase):
    pass

class LecturaResponse(LecturaBase):
    id: int
    sesion_id: int
    timestamp_registro: datetime
    
    class Config:
        from_attributes = True

class LecturasBulkCreate(BaseModel):
    lecturas: List[LecturaCreate]

# Análisis
class AjusteResult(BaseModel):
    tipo: str
    grado: int  # Siempre presente (polinomio para cálculos)
    coef: List[float] = []
    r2: float
    metodo: str
    usar_splines: Optional[bool] = False
    segmentos: Optional[List[Dict[str, Any]]] = None
    num_segmentos: Optional[int] = 0

class ExtremoResult(BaseModel):
    t: float
    consumo: float
    tipo: str  # "maximo" o "minimo"

class EstadisticasResult(BaseModel):
    media: float
    min: float
    max: float
    std: float
    mediana: float

class MaximoLocal(BaseModel):
    t: float
    consumo: float
    segmento: str

class AnalisisResult(BaseModel):
    sesion_id: int
    ajuste: AjusteResult
    maximo: Optional[ExtremoResult] = None
    minimo: Optional[ExtremoResult] = None
    maximos_locales: Optional[List[MaximoLocal]] = None
    consumo_numerico: float
    integral_analitica: Optional[float] = None
    estadisticas: EstadisticasResult

# Import/Export
class CSVImportRequest(BaseModel):
    sesion_id: int
    column_mapping: Dict[str, str]  # {"tiempo": "columna1", "consumo": "columna2"}

