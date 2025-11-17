import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sesionesAPI, importExportAPI } from '../services/api'
import LecturasForm from './LecturasForm'

export default function SesionesList({ sesiones, ubicacion, onSesionCreated }) {
  const [showNewSesion, setShowNewSesion] = useState(false)
  const [showLecturasForm, setShowLecturasForm] = useState(null)
  const [showSimulacionMenu, setShowSimulacionMenu] = useState(null)
  const navigate = useNavigate()

  const handleNuevaSesion = async () => {
    try {
      const response = await sesionesAPI.create({
        ubicacion_id: ubicacion.id,
        nombre: `Sesión ${new Date().toLocaleDateString()}`,
      })
      setShowNewSesion(false)
      onSesionCreated()
      setShowLecturasForm(response.data.id)
    } catch (error) {
      alert('Error al crear sesión: ' + (error.response?.data?.detail || error.message))
    }
  }

  const handleGenerarSimulacion = async (sesionId, variante = "promedio") => {
    try {
      await importExportAPI.generarSimulacion(sesionId, 24, 0.5, variante)
      alert('Simulación generada exitosamente')
      setShowSimulacionMenu(null)
      onSesionCreated()
    } catch (error) {
      alert('Error al generar simulación: ' + (error.response?.data?.detail || error.message))
    }
  }

  const handleEliminarSesion = async (sesionId, nombre) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar la sesión "${nombre || `Sesión #${sesionId}`}"? Esta acción no se puede deshacer.`)) {
      return
    }

    try {
      await sesionesAPI.delete(sesionId)
      alert('Sesión eliminada exitosamente')
      onSesionCreated()
    } catch (error) {
      alert('Error al eliminar sesión: ' + (error.response?.data?.detail || error.message))
    }
  }

  // Cerrar menú de simulación al hacer clic fuera
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSimulacionMenu && !event.target.closest('.relative')) {
        setShowSimulacionMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showSimulacionMenu])

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleNuevaSesion}
          className="flex-1 px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition"
        >
          + Nueva Sesión
        </button>
        <button
          onClick={() => setShowNewSesion(!showNewSesion)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
        >
          📊
        </button>
      </div>

      {sesiones.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="text-4xl mb-3">📊</div>
          <div className="text-gray-600 font-semibold mb-2">No hay sesiones aún</div>
          <div className="text-sm text-gray-500 mb-4">
            Crea una nueva sesión o genera una simulación para comenzar
          </div>
          <button
            onClick={handleNuevaSesion}
            className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition text-sm"
          >
            + Crear Primera Sesión
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sesiones.map((sesion) => (
          <div
            key={sesion.id}
            className="p-4 border rounded-lg hover:bg-gray-50 transition"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="font-semibold">{sesion.nombre || `Sesión #${sesion.id}`}</div>
                <div className="text-sm text-gray-500">
                  {new Date(sesion.fecha_creacion).toLocaleDateString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{sesion.total_lecturas} lecturas</div>
                {sesion.consumo_total > 0 && (
                  <div className="text-xs text-gray-500">{sesion.consumo_total.toFixed(2)} L</div>
                )}
              </div>
              <button
                onClick={() => handleEliminarSesion(sesion.id, sesion.nombre)}
                className="ml-2 text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition"
                title="Eliminar sesión"
              >
                🗑️
              </button>
            </div>
            
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => setShowLecturasForm(sesion.id)}
                className="flex-1 px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200 transition"
              >
                Editar Datos
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowSimulacionMenu(showSimulacionMenu === sesion.id ? null : sesion.id)}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                >
                  Simular ▼
                </button>
                {showSimulacionMenu === sesion.id && (
                  <div 
                    className="absolute right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[180px]"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    {ubicacion.tipo === 'vivienda_promedio' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏡 Simulación Vivienda Promedio
                      </button>
                    ) : ubicacion.tipo === 'vivienda_grande' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏘️ Simulación Vivienda Grande
                      </button>
                    ) : ubicacion.tipo === 'residencial' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏠 Simulación Complejo Residencial
                      </button>
                    ) : ubicacion.tipo === 'comercial' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏢 Simulación Comercial
                      </button>
                    ) : ubicacion.tipo === 'industrial' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏭 Simulación Industrial
                      </button>
                    ) : ubicacion.tipo === 'hotel' ? (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        🏨 Simulación Hotel
                      </button>
                    ) : (
                      <button
                        onClick={() => handleGenerarSimulacion(sesion.id, 'promedio')}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                      >
                        📊 Generar Simulación
                      </button>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => navigate(`/analisis/${sesion.id}`)}
                className="px-3 py-1 text-sm bg-aqua-500 text-white rounded hover:bg-aqua-600 transition"
              >
                Analizar
              </button>
            </div>
          </div>
        ))}
        </div>
      )}

      {showLecturasForm && (
        <LecturasForm
          sesionId={showLecturasForm}
          onClose={() => setShowLecturasForm(null)}
          onSaved={() => {
            setShowLecturasForm(null)
            onSesionCreated()
          }}
        />
      )}
    </div>
  )
}

