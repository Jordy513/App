import React, { useState } from 'react'
import { ubicacionesAPI } from '../services/api'

export default function UbicacionModal({ initialPosition, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    nombre: '',
    tipo: 'vivienda_promedio',
    lat: initialPosition?.lat || '',
    lon: initialPosition?.lng || '',
    direccion: '',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await ubicacionesAPI.create({
        ...formData,
        lat: formData.lat ? parseFloat(formData.lat) : null,
        lon: formData.lon ? parseFloat(formData.lon) : null,
      })
      onCreated()
    } catch (error) {
      alert('Error al crear ubicación: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      className="fixed top-20 right-4 z-[1000] w-80" 
      style={{ pointerEvents: 'auto' }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-lg shadow-2xl border-2 border-aqua-500 relative">
        {/* Header con botón cerrar */}
        <div className="bg-aqua-500 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-bold">Nueva Ubicación</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-xl leading-none w-6 h-6 flex items-center justify-center rounded hover:bg-aqua-600 transition"
            aria-label="Cerrar"
            onMouseDown={(e) => e.stopPropagation()}
          >
            ×
          </button>
        </div>
        
        <div className="p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              required
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="w-full px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-aqua-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Tipo
            </label>
            <select
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="w-full px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-aqua-500"
            >
              <option value="vivienda_promedio">🏡 Vivienda Promedio</option>
              <option value="vivienda_grande">🏘️ Vivienda Grande</option>
              <option value="residencial">🏠 Residencial (Complejo)</option>
              <option value="comercial">🏢 Comercial</option>
              <option value="industrial">🏭 Industrial</option>
              <option value="hotel">🏨 Hotel</option>
            </select>
          </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Latitud
                </label>
                <input
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-aqua-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Longitud
                </label>
                <input
                  type="number"
                  step="any"
                  value={formData.lon}
                  onChange={(e) => setFormData({ ...formData, lon: e.target.value })}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-aqua-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Dirección (opcional)
              </label>
              <input
                type="text"
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                className="w-full px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-aqua-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                onMouseDown={(e) => e.stopPropagation()}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                onMouseDown={(e) => e.stopPropagation()}
                className="flex-1 px-3 py-2 text-sm bg-aqua-500 text-white rounded hover:bg-aqua-600 transition disabled:opacity-50"
              >
                {loading ? 'Creando...' : 'Crear'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

