"""
Modelos de base de datos SQLAlchemy
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    nombre = Column(String)
    rol = Column(String, default="user")
    creado_at = Column(DateTime(timezone=True), server_default=func.now())
    
    ubicaciones = relationship("Ubicacion", back_populates="creador")

class Ubicacion(Base):
    __tablename__ = "ubicaciones"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    tipo = Column(String, nullable=False)  # residencial, comercial, industrial, hotel
    lat = Column(Float)
    lon = Column(Float)
    direccion = Column(Text)
    creado_por = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    creado_at = Column(DateTime(timezone=True), server_default=func.now())
    
    creador = relationship("Usuario", back_populates="ubicaciones")
    sesiones = relationship("Sesion", back_populates="ubicacion", cascade="all, delete-orphan")

class Sesion(Base):
    __tablename__ = "sesiones"
    
    id = Column(Integer, primary_key=True, index=True)
    ubicacion_id = Column(Integer, ForeignKey("ubicaciones.id"), nullable=False)
    nombre = Column(String)
    descripcion = Column(Text)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    total_lecturas = Column(Integer, default=0)
    consumo_total = Column(Float, default=0.0)
    ajuste_json = Column(JSON)  # {tipo, grado, coef, r2, metodo}
    meta_info = Column(JSON)  # estadísticas adicionales
    
    ubicacion = relationship("Ubicacion", back_populates="sesiones")
    lecturas = relationship("Lectura", back_populates="sesion", cascade="all, delete-orphan")

class Lectura(Base):
    __tablename__ = "lecturas"
    
    id = Column(Integer, primary_key=True, index=True)
    sesion_id = Column(Integer, ForeignKey("sesiones.id"), nullable=False)
    tiempo_horas = Column(Float, nullable=False)
    consumo_litros = Column(Float, nullable=False)
    timestamp_registro = Column(DateTime(timezone=True), server_default=func.now())
    origen = Column(String, default="manual")  # manual, csv, simulacion, sensor
    
    sesion = relationship("Sesion", back_populates="lecturas")

