import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Plot from 'react-plotly.js'
import { sesionesAPI, lecturasAPI, analisisAPI } from '../services/api'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import RecomendacionesPanel from '../components/RecomendacionesPanel'
import MathFormula from '../components/MathFormula'

export default function AnalisisView() {
  const { sesionId } = useParams()
  const navigate = useNavigate()
  const [sesion, setSesion] = useState(null)
  const [lecturas, setLecturas] = useState([])
  const [analisis, setAnalisis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showRecomendaciones, setShowRecomendaciones] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [sesionId])

  const cargarDatos = async () => {
    setLoading(true)
    setError(null)
    try {
      const [sesionRes, lecturasRes] = await Promise.all([
        sesionesAPI.getById(sesionId),
        lecturasAPI.getBySesion(sesionId),
      ])
      
      setSesion(sesionRes.data)
      setLecturas(lecturasRes.data)

      // Verificar que hay lecturas
      if (!lecturasRes.data || lecturasRes.data.length === 0) {
        setError('No hay lecturas en esta sesión. Agrega datos primero.')
        setLoading(false)
        return
      }

      if (lecturasRes.data.length < 3) {
        setError('Se necesitan al menos 3 lecturas para realizar el análisis.')
        setLoading(false)
        return
      }

      // Intentar obtener análisis existente o calcularlo
      try {
        const analisisRes = await analisisAPI.getResult(sesionId)
        setAnalisis(analisisRes.data)
      } catch (err) {
        // Si no existe, calcularlo
        try {
          const analisisRes = await analisisAPI.analizar(sesionId)
          setAnalisis(analisisRes.data)
        } catch (err2) {
          console.error('Error al analizar:', err2)
          setError(`Error al realizar análisis: ${err2.response?.data?.detail || err2.message || 'Error desconocido'}`)
        }
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
      setError(`Error al cargar datos: ${error.response?.data?.detail || error.message || 'Error desconocido'}`)
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = async () => {
    const element = document.getElementById('analisis-content')
    const canvas = await html2canvas(element)
    const imgData = canvas.toDataURL('image/png')
    
    const pdf = new jsPDF()
    pdf.text('Reporte de Análisis - Aqua Analytics Pro', 20, 20)
    pdf.addImage(imgData, 'PNG', 10, 30, 190, 0)
    pdf.save(`analisis_sesion_${sesionId}.pdf`)
  }

  const handleExportCSV = () => {
    const csv = [
      ['Tiempo (h)', 'Consumo (L/h)'].join(','),
      ...lecturas.map(l => [l.tiempo_horas, l.consumo_litros].join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lecturas_sesion_${sesionId}.csv`
    a.click()
  }

  const formatFormula = (coef, grado) => {
    let formula = 'f(t) = '
    const terms = []
    
    for (let i = 0; i < coef.length; i++) {
      const potencia = grado - i
      const c = coef[i]
      
      if (Math.abs(c) < 0.0001) continue
      
      let term = ''
      if (i > 0 && c >= 0) term += '+ '
      if (c < 0) term += '- '
      
      const absC = Math.abs(c)
      if (absC !== 1 || potencia === 0) {
        term += absC.toFixed(4)
      }
      
      if (potencia === 1) {
        term += 't'
      } else if (potencia > 1) {
        term += `t^{${potencia}}`
      }
      
      terms.push(term)
    }
    
    formula += terms.join(' ')
    return formula
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">💧</div>
          <div className="text-xl text-gray-600">Cargando análisis...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <div className="text-xl text-gray-600 mb-2">Error</div>
        <div className="text-gray-500 mb-6">{error}</div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Volver al inicio
          </button>
          <button
            onClick={cargarDatos}
            className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  if (!sesion || lecturas.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-4xl mb-4">📊</div>
        <div className="text-xl text-gray-600 mb-2">No hay datos para analizar</div>
        <div className="text-gray-500 mb-6">
          Esta sesión no tiene lecturas. Agrega datos primero desde el panel de sesiones.
        </div>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600"
        >
          Volver al inicio
        </button>
      </div>
    )
  }

  if (!analisis) {
    return (
      <div className="p-8 text-center">
        <div className="text-4xl mb-4">⏳</div>
        <div className="text-xl text-gray-600 mb-2">Calculando análisis...</div>
        <div className="text-gray-500 mb-6">
          Por favor espera mientras se procesan los datos.
        </div>
        <button
          onClick={cargarDatos}
          className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600"
        >
          Reintentar
        </button>
      </div>
    )
  }

  const tiempos = lecturas.map(l => l.tiempo_horas)
  const consumos = lecturas.map(l => l.consumo_litros)

  // Generar curva ajustada - prioridad al polinomio simple
  let curvaAjustada = null
  const usarPiecewise = analisis.ajuste?.segmentos && analisis.ajuste.segmentos.length > 0
  
  if (analisis.ajuste) {
    const tFine = []
    const cFine = []
    const tMin = Math.min(...tiempos)
    const tMax = Math.max(...tiempos)
    
    // Prioridad: usar polinomio simple si existe
    if (analisis.ajuste.coef && analisis.ajuste.coef.length > 0) {
      // Polinomio tradicional (función principal)
      for (let t = tMin; t <= tMax; t += 0.1) {
        tFine.push(t)
        let valor = 0
        const grado = analisis.ajuste.grado || 2
        for (let i = 0; i < analisis.ajuste.coef.length; i++) {
          const potencia = grado - i
          valor += analisis.ajuste.coef[i] * Math.pow(t, potencia)
        }
        // No permitir valores negativos para consumo (solo mostrar si es positivo o cercano a 0)
        cFine.push(Math.max(0, valor))
      }
    } else if (usarPiecewise && analisis.ajuste.segmentos) {
      // Función por partes: evaluar cada segmento (solo si no hay polinomio simple)
      for (let t = tMin; t <= tMax; t += 0.05) {
        tFine.push(t)
        let valor = null
        
        // Buscar en qué segmento está t
        for (const seg of analisis.ajuste.segmentos) {
          if (t >= seg.t_inicio && t <= seg.t_fin) {
            // Evaluar polinomio del segmento
            const coef = seg.coef
            const grado = analisis.ajuste.grado || 2
            valor = 0
            for (let i = 0; i < coef.length; i++) {
              const potencia = grado - i
              valor += coef[i] * Math.pow(t, potencia)
            }
            break
          }
        }
        
        // Si no está en ningún segmento, usar interpolación lineal
        if (valor === null) {
          let idx = 0
          for (let i = 0; i < tiempos.length - 1; i++) {
            if (t >= tiempos[i] && t <= tiempos[i + 1]) {
              idx = i
              break
            }
          }
          if (idx < tiempos.length - 1) {
            const t1 = tiempos[idx]
            const t2 = tiempos[idx + 1]
            const c1 = consumos[idx]
            const c2 = consumos[idx + 1]
            const factor = (t - t1) / (t2 - t1)
            valor = c1 + (c2 - c1) * factor
          } else {
            valor = consumos[consumos.length - 1]
          }
        }
        
        cFine.push(valor)
      }
    }
    
    if (tFine.length > 0) {
      curvaAjustada = { x: tFine, y: cFine }
    }
  }

  // SIEMPRE mostrar función polinómica simple (principal)
  let formulaStr = null
  
  // Prioridad: mostrar polinomio simple si existe
  if (analisis && analisis.ajuste && analisis.ajuste.coef && Array.isArray(analisis.ajuste.coef) && analisis.ajuste.coef.length > 0) {
    formulaStr = formatFormula(analisis.ajuste.coef, analisis.ajuste.grado || 2)
  } 
  // Si no hay polinomio simple pero hay función por partes, mostrar esa
  else if (usarPiecewise && analisis.ajuste && analisis.ajuste.segmentos && analisis.ajuste.segmentos.length > 0) {
    // Construir fórmula por partes
    const segmentosStr = analisis.ajuste.segmentos.map((seg, idx) => {
      const coef = seg.coef
      const grado = analisis.ajuste.grado || 2
      let termStr = ''
      for (let i = 0; i < coef.length; i++) {
        const potencia = grado - i
        const c = coef[i]
        if (Math.abs(c) < 0.0001) continue
        const signo = c >= 0 && i > 0 ? '+' : ''
        const coefStr = Math.abs(c).toFixed(3)
        if (potencia === 0) termStr += `${signo}${coefStr}`
        else if (potencia === 1) termStr += `${signo}${coefStr}t`
        else termStr += `${signo}${coefStr}t^{${potencia}}`
      }
      return `f_{${idx+1}}(t) = ${termStr}, \\quad ${seg.t_inicio.toFixed(1)} \\leq t \\leq ${seg.t_fin.toFixed(1)}`
    }).join(' \\\\ ')
    formulaStr = `f(t) = \\begin{cases} ${segmentosStr} \\end{cases}`
  }

  // Derivada analítica - prioridad al polinomio simple
  let derivadaStr = null
  let segundaDerivadaStr = null
  
  // Prioridad: derivada del polinomio simple
  if (analisis && analisis.ajuste && analisis.ajuste.grado === 2 && analisis.ajuste.coef && Array.isArray(analisis.ajuste.coef) && analisis.ajuste.coef.length > 1) {
    derivadaStr = `f'(t) = ${(2 * analisis.ajuste.coef[0]).toFixed(4)}t ${analisis.ajuste.coef[1] >= 0 ? '+' : ''}${analisis.ajuste.coef[1].toFixed(4)}`
    segundaDerivadaStr = `f''(t) = ${(2 * analisis.ajuste.coef[0]).toFixed(4)}`
  } else if (analisis && analisis.ajuste && analisis.ajuste.coef && Array.isArray(analisis.ajuste.coef) && analisis.ajuste.coef.length > 0) {
    derivadaStr = `f'(t) = \\text{Derivada del polinomio de grado ${analisis.ajuste.grado || 2}}`
  } else if (usarPiecewise && analisis.ajuste && analisis.ajuste.segmentos) {
    // Derivadas por segmentos (solo si no hay polinomio simple)
    const derivadasSegmentos = analisis.ajuste.segmentos.map((seg, idx) => {
      const coef = seg.coef
      const grado = analisis.ajuste.grado || 2
      if (grado === 2 && coef.length >= 3) {
        const a = coef[0]
        const b = coef[1]
        return `f'_{${idx+1}}(t) = ${(2 * a).toFixed(4)}t ${b >= 0 ? '+' : ''}${b.toFixed(4)}, \\quad ${seg.t_inicio.toFixed(1)} \\leq t \\leq ${seg.t_fin.toFixed(1)}`
      }
      return `f'_{${idx+1}}(t), \\quad ${seg.t_inicio.toFixed(1)} \\leq t \\leq ${seg.t_fin.toFixed(1)}`
    }).join(' \\\\ ')
    derivadaStr = `f'(t) = \\begin{cases} ${derivadasSegmentos} \\end{cases}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header fijo */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Análisis de Consumo
              </h1>
              <p className="text-sm text-gray-500">{sesion.nombre || `Sesión #${sesionId}`}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowRecomendaciones(!showRecomendaciones)}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm"
              >
                {showRecomendaciones ? '📊 Ocultar' : '🤖 Recomendaciones'}
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
              >
                ← Volver
              </button>
              <button
                onClick={handleExportCSV}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm"
              >
                📥 CSV
              </button>
              <button
                onClick={handleExportPDF}
                className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition text-sm"
              >
                📄 PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8" id="analisis-content">
        {/* Panel de recomendaciones */}
        {showRecomendaciones && (
          <RecomendacionesPanel sesionId={parseInt(sesionId)} />
        )}

        {/* Gráfico principal */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Curva de Consumo de Agua</h2>
          <div style={{ width: '100%', height: '500px' }}>
            <Plot
              data={[
                {
                  x: tiempos,
                  y: consumos,
                  type: 'scatter',
                  mode: 'markers+lines',
                  name: 'Datos registrados',
                  marker: { color: '#1991b9', size: 6 },
                  line: { color: '#1991b9', width: 2 },
                  fill: 'tozeroy',
                  fillcolor: 'rgba(25, 145, 185, 0.1)',
                },
                ...(curvaAjustada ? [{
                  x: curvaAjustada.x,
                  y: curvaAjustada.y,
                  type: 'scatter',
                  mode: 'lines',
                  name: 'Función polinómica ajustada',
                  line: { 
                    color: '#f59e0b', 
                    width: 3, 
                    shape: 'linear'
                  },
                }] : []),
                ...(analisis.maximo ? [{
                  x: [analisis.maximo.t],
                  y: [analisis.maximo.consumo],
                  type: 'scatter',
                  mode: 'markers+text',
                  name: `Máximo (${analisis.maximo.t.toFixed(1)}h)`,
                  text: [`${analisis.maximo.consumo.toFixed(1)} L/h`],
                  textposition: 'top',
                  textfont: { color: '#ef4444', size: 12, weight: 'bold' },
                  marker: { color: '#ef4444', size: 20, symbol: 'star' },
                }] : []),
                ...(analisis.maximos_locales && analisis.maximos_locales.length > 0 ? analisis.maximos_locales.slice(0, 3).map((max, idx) => ({
                  x: [max.t],
                  y: [max.consumo],
                  type: 'scatter',
                  mode: 'markers+text',
                  name: `Máximo Local ${idx + 1}`,
                  text: [`${max.consumo.toFixed(1)} L/h`],
                  textposition: 'top',
                  textfont: { color: '#ff6b6b', size: 10 },
                  marker: { color: '#ff6b6b', size: 15, symbol: 'diamond' },
                })) : []),
              ]}
              layout={{
                title: '',
                xaxis: { 
                  title: 'Tiempo (horas)',
                  showgrid: true,
                  gridcolor: '#e5e7eb',
                  range: [Math.min(...tiempos) - 1, Math.max(...tiempos) + 1]
                },
                yaxis: { 
                  title: 'Consumo (L/h)',
                  showgrid: true,
                  gridcolor: '#e5e7eb',
                  range: [Math.max(0, Math.min(...consumos) - 5), Math.max(...consumos) * 1.2]
                },
                hovermode: 'closest',
                plot_bgcolor: 'white',
                paper_bgcolor: 'white',
                legend: {
                  orientation: 'h',
                  y: -0.2,
                  x: 0.5,
                  xanchor: 'center'
                },
                margin: { t: 20, b: 60, l: 60, r: 20 }
              }}
              config={{
                displayModeBar: true,
                modeBarButtonsToRemove: ['lasso2d', 'select2d'],
                displaylogo: false
              }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        {/* Paneles matemáticos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Función ajustada */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4 text-aqua-700">📐 Función Ajustada</h2>
            {formulaStr ? (
              <div className="space-y-3">
                <div className="bg-gray-50 p-4 rounded border text-center">
                  <div className="text-sm text-gray-600 mb-2">Función Polinómica Aproximada:</div>
                  <MathFormula 
                    formula={`$$${formulaStr}$$`}
                    className="text-lg"
                  />
                  {usarPiecewise && analisis.ajuste && analisis.ajuste.segmentos && analisis.ajuste.segmentos.length > 0 && (
                    <div className="text-xs text-gray-500 mt-2">
                      También disponible: Función por partes con {analisis.ajuste.num_segmentos || analisis.ajuste.segmentos.length} segmentos.
                    </div>
                  )}
                </div>
                {analisis.ajuste && analisis.ajuste.r2 !== undefined && (
                  <div className="flex items-center gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">R² = </span>
                      <span className="font-bold text-aqua-600">{analisis.ajuste.r2.toFixed(4)}</span>
                    </div>
                    <div className="text-gray-500">
                      {analisis.ajuste.r2 > 0.9 ? 'Excelente ajuste' : 
                       analisis.ajuste.r2 > 0.7 ? 'Buen ajuste' : 'Ajuste moderado'}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500">
                <div className="mb-2">No se pudo ajustar una función</div>
                {analisis.ajuste && (
                  <div className="text-xs text-gray-400">
                    Debug: coef={JSON.stringify(analisis.ajuste.coef)}, 
                    grado={analisis.ajuste.grado}, 
                    tipo={analisis.ajuste.tipo}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Derivada */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4 text-green-600">📉 Derivada</h2>
            {derivadaStr ? (
              <div className="space-y-3">
                <div className="bg-gray-50 p-4 rounded border text-center">
                  <MathFormula 
                    formula={`$$${derivadaStr}$$`}
                    className="text-lg"
                  />
                </div>
                {segundaDerivadaStr && (
                  <div className="bg-blue-50 p-3 rounded border border-blue-200 text-center">
                    <div className="text-sm text-gray-600 mb-1">Segunda Derivada:</div>
                    <MathFormula 
                      formula={`$$${segundaDerivadaStr}$$`}
                      className="text-base"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500">Derivada no disponible</div>
            )}
          </div>

          {/* Integral */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4 text-purple-600">📊 Cálculo Integral</h2>
            <div className="space-y-3">
              <div className="bg-blue-50 p-4 rounded border border-blue-200">
                <div className="text-sm text-gray-600 mb-1">Método Numérico (Trapecio):</div>
                <div className="font-mono text-2xl font-bold text-blue-700">
                  {analisis.consumo_numerico.toFixed(2)} L
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  ∫<sub>{Math.min(...tiempos).toFixed(1)}</sub><sup>{Math.max(...tiempos).toFixed(1)}</sup> f(t) dt
                </div>
              </div>
              {analisis.integral_analitica && (
                <div className="bg-green-50 p-4 rounded border border-green-200">
                  <div className="text-sm text-gray-600 mb-1">Método Analítico (Polinomio):</div>
                  <div className="font-mono text-2xl font-bold text-green-700">
                    {analisis.integral_analitica.toFixed(2)} L
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Usando antiderivada del polinomio ajustado
                  </div>
                  {analisis.ajuste && analisis.ajuste.grado === 2 && analisis.ajuste.coef && analisis.ajuste.coef.length > 0 && (
                    <div className="text-xs text-gray-600 mt-2 font-mono">
                      F(t) = {(analisis.ajuste.coef[0]/3).toFixed(4)}t³ + {(analisis.ajuste.coef[1]/2).toFixed(4)}t² + {analisis.ajuste.coef[2].toFixed(4)}t + C
                    </div>
                  )}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-2">
                Consumo total en el periodo analizado ({Math.min(...tiempos).toFixed(1)}h a {Math.max(...tiempos).toFixed(1)}h)
              </div>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4 text-orange-600">📈 Estadísticas</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Media:</span>
                <span className="font-mono font-bold">{analisis.estadisticas.media.toFixed(2)} L/h</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Máximo:</span>
                <span className="font-mono font-bold text-red-600">{analisis.estadisticas.max.toFixed(2)} L/h</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Mínimo:</span>
                <span className="font-mono font-bold text-green-600">{analisis.estadisticas.min.toFixed(2)} L/h</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Desv. Estándar:</span>
                <span className="font-mono font-bold">{analisis.estadisticas.std.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Mediana:</span>
                <span className="font-mono font-bold">{analisis.estadisticas.mediana.toFixed(2)} L/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Máximos Locales (Objetivo principal: usar derivadas) */}
        {analisis.maximos_locales && analisis.maximos_locales.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-red-600">🔝 Máximos Locales (usando derivadas)</h2>
            <div className="text-sm text-gray-600 mb-4">
              Máximos encontrados resolviendo f'(t) = 0 en cada segmento
            </div>
            <div className="space-y-3">
              {analisis.maximos_locales.map((max, idx) => (
                <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-red-800">Máximo Local {idx + 1}</div>
                      <div className="text-xs text-gray-600 mt-1">{max.segmento}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">{max.consumo.toFixed(2)} L/h</div>
                      <div className="text-sm text-gray-600">t = {max.t.toFixed(2)} h</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-gray-700">
              <strong>Método:</strong> Se calculó f'(t) = 0 para encontrar los puntos críticos.
              {analisis.ajuste && analisis.ajuste.coef && analisis.ajuste.coef.length > 0 && (
                <div className="mt-1">
                  Para el polinomio cuadrático f(t) = {analisis.ajuste.coef[0].toFixed(4)}t² + {analisis.ajuste.coef[1].toFixed(4)}t + {analisis.ajuste.coef[2].toFixed(4)},
                  el máximo se encuentra en t = -b/(2a) = {analisis.ajuste.coef[1] !== 0 ? (-analisis.ajuste.coef[1] / (2 * analisis.ajuste.coef[0])).toFixed(2) : 'N/A'} horas.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
