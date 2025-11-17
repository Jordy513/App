"""
Generadores de patrones de consumo
Migrado desde gui-water-system.py
"""
import numpy as np
from typing import Tuple, List

class GeneradorPatrones:
    """Generador de patrones de consumo de agua simulados"""
    
    @staticmethod
    def vivienda_promedio(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón para vivienda promedio (casa individual pequeña - consumo más bajo)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        base = 5  # Base muy baja para casa individual pequeña
        
        for ti in t:
            # Pico matutino (6-9)
            if 6 <= ti <= 9:
                consumo = base + 15 * np.exp(-((ti - 7.5) ** 2) / 1.5)
            # Pico vespertino (18-22)
            elif 18 <= ti <= 22:
                consumo = base + 12 * np.exp(-((ti - 20) ** 2) / 2)
            # Día
            elif 9 < ti < 18:
                consumo = base + 4 + 1.5 * np.sin((ti - 9) * np.pi / 9)
            # Noche
            else:
                consumo = base + np.random.uniform(-1, 1)
            
            c.append(max(2, consumo + np.random.normal(0, 1)))
        
        return t.tolist(), c
    
    @staticmethod
    def vivienda_grande(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón para vivienda grande (casa individual grande - consumo medio)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        base = 12  # Base media para casa individual grande
        
        for ti in t:
            # Pico matutino (6-9)
            if 6 <= ti <= 9:
                consumo = base + 20 * np.exp(-((ti - 7.5) ** 2) / 1.5)
            # Pico vespertino (18-22)
            elif 18 <= ti <= 22:
                consumo = base + 18 * np.exp(-((ti - 20) ** 2) / 2)
            # Día
            elif 9 < ti < 18:
                consumo = base + 8 + 2 * np.sin((ti - 9) * np.pi / 9)
            # Noche
            else:
                consumo = base + np.random.uniform(-2, 2)
            
            c.append(max(5, consumo + np.random.normal(0, 1.5)))
        
        return t.tolist(), c
    
    @staticmethod
    def residencial(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón residencial (complejo de casas - consumo medio-alto)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        base = 25  # Base más alta para complejo de casas
        
        for ti in t:
            # Pico matutino (6-9)
            if 6 <= ti <= 9:
                consumo = base + 30 * np.exp(-((ti - 7.5) ** 2) / 1.5)
            # Pico vespertino (18-22)
            elif 18 <= ti <= 22:
                consumo = base + 28 * np.exp(-((ti - 20) ** 2) / 2)
            # Día
            elif 9 < ti < 18:
                consumo = base + 10 + 3 * np.sin((ti - 9) * np.pi / 9)
            # Noche
            else:
                consumo = base + np.random.uniform(-3, 3)
            
            c.append(max(10, consumo + np.random.normal(0, 2)))
        
        return t.tolist(), c
    
    @staticmethod
    def comercial(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón comercial (consumo medio-alto)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        
        for ti in t:
            if 8 <= ti <= 18:
                consumo = 35 + 18 * np.sin((ti - 8) * np.pi / 10)
            elif 7 <= ti < 8:
                consumo = 10 + 25 * (ti - 7)
            elif 18 < ti <= 20:
                consumo = 35 - 15 * (ti - 18)
            else:
                consumo = 8
            
            c.append(max(5, consumo + np.random.normal(0, 2)))
        
        return t.tolist(), c
    
    @staticmethod
    def industrial(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón industrial (consumo alto - el más alto)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        base = 60  # Base más alta para industrial
        
        for ti in t:
            # Variación durante el día con picos en horas laborales
            if 6 <= ti <= 18:
                variacion = 15 * np.sin((ti - 6) * np.pi / 12)
            else:
                variacion = -10  # Menor consumo en horas no laborales
            consumo = base + variacion + np.random.normal(0, 3)
            c.append(max(35, consumo))
        
        return t.tolist(), c
    
    @staticmethod
    def hotel(horas: float = 24, intervalo: float = 0.5) -> Tuple[List[float], List[float]]:
        """Generar patrón hotel (consumo medio-alto)"""
        t = np.arange(0, horas + intervalo, intervalo)
        c = []
        
        for ti in t:
            base = 30  # Base más alta que residencial pero menos que industrial
            # Check-in/Check-out (14-16)
            if 14 <= ti <= 16:
                consumo = base + 25
            # Desayuno (7-10)
            elif 7 <= ti <= 10:
                consumo = base + 20
            # Cena (19-22)
            elif 19 <= ti <= 22:
                consumo = base + 22
            else:
                consumo = base + 8
            
            c.append(max(20, consumo + np.random.normal(0, 2)))
        
        return t.tolist(), c
    
    @staticmethod
    def generar(tipo: str, horas: float = 24, intervalo: float = 0.5, variante: str = "promedio") -> Tuple[List[float], List[float]]:
        """
        Generar patrón según tipo
        
        Args:
            tipo: "vivienda_promedio", "vivienda_grande", "residencial", "comercial", "industrial", "hotel"
            variante: No se usa actualmente, mantenido para compatibilidad
        """
        if tipo == "vivienda_promedio":
            return GeneradorPatrones.vivienda_promedio(horas, intervalo)
        elif tipo == "vivienda_grande":
            return GeneradorPatrones.vivienda_grande(horas, intervalo)
        elif tipo == "residencial":
            return GeneradorPatrones.residencial(horas, intervalo)
        elif tipo == "comercial":
            return GeneradorPatrones.comercial(horas, intervalo)
        elif tipo == "industrial":
            return GeneradorPatrones.industrial(horas, intervalo)
        elif tipo == "hotel":
            return GeneradorPatrones.hotel(horas, intervalo)
        else:
            raise ValueError(f"Tipo de patrón no válido: {tipo}")

