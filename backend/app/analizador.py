"""
Analizador matemático avanzado
Usa función por partes (piecewise) con 3-4 segmentos para mejor ajuste realista
"""
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.optimize import curve_fit
from typing import Tuple, Optional, List, Dict, Any

class AnalizadorAvanzado:
    """Analizador de consumo de agua con cálculo diferencial e integral"""
    
    def __init__(self, tiempos: List[float], consumos: List[float], grado: int = 2, usar_piecewise: bool = True):
        """
        Inicializar analizador
        
        Args:
            tiempos: Lista de tiempos en horas
            consumos: Lista de consumos en L/h
            grado: Grado del polinomio por segmento (default: 2 = cuadrático)
            usar_piecewise: Si True, usa función por partes con 3-4 segmentos
        """
        self.tiempos = np.array(tiempos)
        self.consumos = np.array(consumos)
        self.grado = grado
        self.usar_piecewise = usar_piecewise
        self.coeficientes = None  # Polinomio global (fallback)
        self.segmentos = []  # Lista de segmentos: [(t_inicio, t_fin, coef), ...]
        self.r_squared = 0.0
        self.ajustar_funcion()
    
    def ajustar_funcion(self):
        """Ajustar función por partes o polinomio simple"""
        if len(self.tiempos) < 3:
            return
        
        try:
            # SIEMPRE calcular polinomio simple primero (función principal)
            if len(self.tiempos) >= self.grado + 1:
                self.coeficientes = np.polyfit(self.tiempos, self.consumos, self.grado)
                p = np.poly1d(self.coeficientes)
                y_pred = p(self.tiempos)
                ss_res = np.sum((self.consumos - y_pred) ** 2)
                ss_tot = np.sum((self.consumos - np.mean(self.consumos)) ** 2)
                self.r_squared = 1 - (ss_res / ss_tot) if ss_tot > 0 else 0.0
            
            # Si usar_piecewise y hay suficientes datos, también calcular función por partes
            if self.usar_piecewise and len(self.tiempos) >= 6:
                # Dividir en 3-4 segmentos
                num_segmentos = min(4, max(3, len(self.tiempos) // 8))
                self.segmentos = []
                
                t_min = min(self.tiempos)
                t_max = max(self.tiempos)
                
                # Dividir el rango de tiempo
                puntos_division = np.linspace(t_min, t_max, num_segmentos + 1)
                
                r_squared_total = 0.0
                total_puntos = 0
                
                for i in range(num_segmentos):
                    t_inicio = puntos_division[i]
                    t_fin = puntos_division[i + 1]
                    
                    # Encontrar índices en este segmento
                    mask = (self.tiempos >= t_inicio) & (self.tiempos <= t_fin)
                    t_seg = self.tiempos[mask]
                    c_seg = self.consumos[mask]
                    
                    if len(t_seg) >= self.grado + 1:
                        # Ajustar polinomio al segmento
                        coef = np.polyfit(t_seg, c_seg, self.grado)
                        p = np.poly1d(coef)
                        y_pred = p(t_seg)
                        
                        # Calcular R² del segmento
                        ss_res = np.sum((c_seg - y_pred) ** 2)
                        ss_tot = np.sum((c_seg - np.mean(c_seg)) ** 2)
                        r2_seg = 1 - (ss_res / ss_tot) if ss_tot > 0 else 0.0
                        
                        self.segmentos.append({
                            't_inicio': float(t_inicio),
                            't_fin': float(t_fin),
                            'coef': coef.tolist(),
                            'r2': float(r2_seg)
                        })
                        
                        r_squared_total += r2_seg * len(t_seg)
                        total_puntos += len(t_seg)
                
                # Si se calcularon segmentos, usar su R² promedio
                if total_puntos > 0 and len(self.segmentos) > 0:
                    self.r_squared = r_squared_total / total_puntos
                
        except Exception as e:
            print(f"Error en ajuste: {e}")
            self.coeficientes = None
            self.segmentos = []
    
    def obtener_funcion_str(self) -> str:
        """Obtener representación string de la función"""
        if self.segmentos:
            return f"Función por partes ({len(self.segmentos)} segmentos)"
        if self.coeficientes is None:
            return "No disponible"
        p = np.poly1d(self.coeficientes)
        return str(p)
    
    def evaluar(self, t: float) -> float:
        """Evaluar función en punto t"""
        if self.segmentos:
            # Buscar en qué segmento está t
            for seg in self.segmentos:
                if seg['t_inicio'] <= t <= seg['t_fin']:
                    coef = np.array(seg['coef'])
                    p = np.poly1d(coef)
                    return float(p(t))
            # Si está fuera, usar el segmento más cercano
            if t < self.segmentos[0]['t_inicio']:
                coef = np.array(self.segmentos[0]['coef'])
                return float(np.poly1d(coef)(t))
            elif t > self.segmentos[-1]['t_fin']:
                coef = np.array(self.segmentos[-1]['coef'])
                return float(np.poly1d(coef)(t))
        
        if self.coeficientes is None:
            return 0.0
        p = np.poly1d(self.coeficientes)
        return float(p(t))
    
    def evaluar_polinomio(self, t: float) -> float:
        """Evaluar polinomio global (para compatibilidad)"""
        if self.coeficientes is None:
            return 0.0
        p = np.poly1d(self.coeficientes)
        return float(p(t))
    
    def derivada_analitica(self, t: float) -> float:
        """Calcular derivada analítica en punto t"""
        if self.segmentos:
            # Buscar en qué segmento está t
            for seg in self.segmentos:
                if seg['t_inicio'] <= t <= seg['t_fin']:
                    coef = np.array(seg['coef'])
                    p_deriv = np.polyder(coef)
                    p_deriv_poly = np.poly1d(p_deriv)
                    return float(p_deriv_poly(t))
            # Si está fuera, usar el segmento más cercano
            if t < self.segmentos[0]['t_inicio']:
                coef = np.array(self.segmentos[0]['coef'])
                p_deriv = np.polyder(coef)
                return float(np.poly1d(p_deriv)(t))
            elif t > self.segmentos[-1]['t_fin']:
                coef = np.array(self.segmentos[-1]['coef'])
                p_deriv = np.polyder(coef)
                return float(np.poly1d(p_deriv)(t))
        
        if self.coeficientes is None or len(self.coeficientes) < 2:
            return 0.0
        
        p_deriv = np.polyder(self.coeficientes)
        p_deriv_poly = np.poly1d(p_deriv)
        return float(p_deriv_poly(t))
    
    def encontrar_maximos_locales(self) -> List[Dict[str, float]]:
        """
        Encontrar máximos locales usando derivadas
        Objetivo principal: usar derivadas para determinar horas de mayor consumo
        """
        maximos = []
        
        # PRIORIDAD: Buscar máximo usando derivada del polinomio simple
        if self.coeficientes is not None and len(self.coeficientes) >= 3 and self.grado == 2:
            a, b, c = self.coeficientes[0], self.coeficientes[1], self.coeficientes[2]
            if abs(a) > 1e-10 and a < 0:  # Máximo (parábola hacia abajo)
                t_max = -b / (2 * a)
                t_min_data = min(self.tiempos)
                t_max_data = max(self.tiempos)
                if t_min_data <= t_max <= t_max_data:
                    c_max = self.evaluar_polinomio(t_max)
                    maximos.append({
                        't': float(t_max),
                        'consumo': float(c_max),
                        'segmento': f'Máximo por derivada (f\'(t)=0)'
                    })
        
        # También buscar en segmentos si existen
        if self.segmentos:
            for seg in self.segmentos:
                coef = np.array(seg['coef'])
                if len(coef) >= 3 and self.grado == 2:
                    a, b, c = coef[0], coef[1], coef[2]
                    if abs(a) > 1e-10 and a < 0:  # Máximo (parábola hacia abajo)
                        t_max = -b / (2 * a)
                        if seg['t_inicio'] <= t_max <= seg['t_fin']:
                            c_max = self.evaluar(t_max)
                            maximos.append({
                                't': float(t_max),
                                'consumo': float(c_max),
                                'segmento': f"Segmento {seg['t_inicio']:.1f}-{seg['t_fin']:.1f}h"
                            })
        
        # Si no se encontraron máximos con derivadas, usar datos reales
        if not maximos:
            # Buscar todos los picos locales en los datos
            for i in range(1, len(self.consumos) - 1):
                if self.consumos[i] > self.consumos[i-1] and self.consumos[i] > self.consumos[i+1]:
                    # Es un pico local
                    if self.consumos[i] > np.mean(self.consumos) * 1.1:  # Solo picos significativos
                        maximos.append({
                            't': float(self.tiempos[i]),
                            'consumo': float(self.consumos[i]),
                            'segmento': 'Pico local en datos'
                        })
            
            # Si aún no hay, usar el máximo global
            if not maximos:
                idx_max = np.argmax(self.consumos)
                maximos.append({
                    't': float(self.tiempos[idx_max]),
                    'consumo': float(self.consumos[idx_max]),
                    'segmento': 'Máximo global'
                })
        
        # Ordenar por consumo descendente
        maximos.sort(key=lambda x: x['consumo'], reverse=True)
        return maximos
    
    def encontrar_extremos(self) -> Tuple[Optional[float], Optional[float], Optional[float], Optional[float]]:
        """
        Encontrar máximo y mínimo globales
        """
        # PRIORIDAD: Buscar máximo usando derivada del polinomio
        t_max = None
        c_max = None
        
        if self.coeficientes is not None and len(self.coeficientes) >= 3 and self.grado == 2:
            a, b, c = self.coeficientes[0], self.coeficientes[1], self.coeficientes[2]
            if abs(a) > 1e-10 and a < 0:  # Máximo (parábola hacia abajo)
                t_max_poly = -b / (2 * a)
                t_min_data = min(self.tiempos)
                t_max_data = max(self.tiempos)
                if t_min_data <= t_max_poly <= t_max_data:
                    c_max_poly = self.evaluar_polinomio(t_max_poly)
                    # Verificar que el máximo del polinomio sea razonable
                    max_real = float(np.max(self.consumos))
                    if c_max_poly > 0 and abs(c_max_poly - max_real) / max_real < 2.0:  # No más del doble del máximo real
                        t_max = float(t_max_poly)
                        c_max = float(c_max_poly)
        
        # Si no se encontró con derivada, usar datos reales
        if t_max is None:
            idx_max = np.argmax(self.consumos)
            t_max = float(self.tiempos[idx_max])
            c_max = float(self.consumos[idx_max])
        
        # Mínimo de datos reales
        idx_min = np.argmin(self.consumos)
        t_min = float(self.tiempos[idx_min])
        c_min = float(self.consumos[idx_min])
        
        return (t_max, c_max, t_min, c_min)
    
    def consumo_total_numerico(self) -> float:
        """
        Calcular consumo total usando integración numérica (trapecio)
        Objetivo principal: aplicar integrales para calcular consumo total
        """
        return float(np.trapz(self.consumos, self.tiempos))
    
    def integral_analitica(self, t0: float, t1: float) -> Optional[float]:
        """
        Calcular integral analítica entre t0 y t1
        Objetivo principal: aplicar integrales para calcular consumo total
        """
        if self.segmentos:
            # Integrar por segmentos
            integral_total = 0.0
            for seg in self.segmentos:
                seg_inicio = max(seg['t_inicio'], t0)
                seg_fin = min(seg['t_fin'], t1)
                
                if seg_inicio < seg_fin:
                    coef = np.array(seg['coef'])
                    p_int = np.polyint(coef)
                    F_poly = np.poly1d(p_int)
                    integral_total += float(F_poly(seg_fin) - F_poly(seg_inicio))
            
            return integral_total if integral_total > 0 else None
        
        if self.coeficientes is None:
            return None
        
        # Integrar polinomio global
        p_int = np.polyint(self.coeficientes)
        F_poly = np.poly1d(p_int)
        return float(F_poly(t1) - F_poly(t0))
    
    def obtener_estadisticas(self) -> Dict[str, float]:
        """Calcular estadísticas descriptivas"""
        return {
            "media": float(np.mean(self.consumos)),
            "min": float(np.min(self.consumos)),
            "max": float(np.max(self.consumos)),
            "std": float(np.std(self.consumos)),
            "mediana": float(np.median(self.consumos))
        }
    
    def obtener_resultado_completo(self) -> Dict[str, Any]:
        """Obtener resultado completo del análisis"""
        t_max, c_max, t_min, c_min = self.encontrar_extremos()
        maximos_locales = self.encontrar_maximos_locales()
        
        metodo = "piecewise" if self.segmentos else "polyfit"
        tipo = "piecewise" if self.segmentos else "polynomial"
        
        # Calcular integral analítica
        integral_analitica = self.integral_analitica(min(self.tiempos), max(self.tiempos))
        
        # Asegurar que siempre haya coeficientes
        coef_list = []
        if self.coeficientes is not None:
            coef_list = self.coeficientes.tolist()
        
        resultado = {
            "ajuste": {
                "tipo": "polynomial",  # Siempre mostrar como polynomial para cálculos
                "grado": self.grado,
                "coef": coef_list,
                "r2": float(self.r_squared),
                "metodo": metodo,
                "usar_splines": False,
                "segmentos": self.segmentos or [],
                "num_segmentos": len(self.segmentos) if self.segmentos else 0
            },
            "maximo": {
                "t": t_max,
                "consumo": c_max,
                "tipo": "maximo"
            } if t_max is not None else None,
            "minimo": {
                "t": t_min,
                "consumo": c_min,
                "tipo": "minimo"
            } if t_min is not None else None,
            "maximos_locales": maximos_locales,  # Nuevo: lista de máximos locales
            "consumo_numerico": self.consumo_total_numerico(),
            "integral_analitica": integral_analitica,
            "estadisticas": self.obtener_estadisticas()
        }
        
        return resultado
