import React, { useState, useEffect } from 'react'
import { recomendacionesAPI } from '../services/api'

export default function RecomendacionesPanel({ sesionId }) {
  const [recomendaciones, setRecomendaciones] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [usarIA, setUsarIA] = useState(false)

  const cargarRecomendaciones = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await recomendacionesAPI.obtener(sesionId, usarIA)
      setRecomendaciones(response.data)
    } catch (err) {
      setError('No se pudieron cargar las recomendaciones. Verifica que el backend esté corriendo.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarRecomendaciones()
  }, [sesionId, usarIA])

  const getPrioridadColor = (prioridad) => {
    switch (prioridad) {
      case 'alta':
        return 'border-red-300 bg-red-50'
      case 'media':
        return 'border-yellow-300 bg-yellow-50'
      default:
        return 'border-blue-300 bg-blue-50'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border-2 border-green-200">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            🤖 Plan de Mejoras
          </h2>
          {recomendaciones && (
            <p className="text-sm text-gray-500 mt-1">
              Fuente: {recomendaciones.fuente}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={usarIA}
              onChange={(e) => setUsarIA(e.target.checked)}
              className="rounded"
            />
            <span>Usar IA (requiere API key)</span>
          </label>
          <button
            onClick={cargarRecomendaciones}
            disabled={loading}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 text-sm"
          >
            {loading ? 'Cargando...' : '🔄 Actualizar'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">💧</div>
          <div className="text-gray-600">Analizando datos...</div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          ⚠️ {error}
        </div>
      )}

      {recomendaciones && !loading && (
        <div className="space-y-4">
          {recomendaciones.recomendaciones && recomendaciones.recomendaciones.length > 0 ? (
            recomendaciones.recomendaciones.map((rec, index) => (
              <div
                key={index}
                className={`border-2 rounded-lg p-4 ${getPrioridadColor(rec.prioridad)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-gray-800">{rec.titulo}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        rec.prioridad === 'alta' ? 'bg-red-200 text-red-800' :
                        rec.prioridad === 'media' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-blue-200 text-blue-800'
                      }`}>
                        {rec.prioridad}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">{rec.descripcion}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No hay recomendaciones disponibles
            </div>
          )}

          {recomendaciones.resumen && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">{recomendaciones.resumen}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

