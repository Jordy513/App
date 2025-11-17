import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate } from 'react-router-dom'
import { ubicacionesAPI, sesionesAPI } from '../services/api'
import api from '../services/api'
import SesionesList from '../components/SesionesList'
import UbicacionModal from '../components/UbicacionModal'
import AyudaModal from '../components/AyudaModal'

// Fix para iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const tipoIconos = {
  vivienda_promedio: '🏡',
  vivienda_grande: '🏘️',
  residencial: '🏠',
  comercial: '🏢',
  industrial: '🏭',
  hotel: '🏨',
}

function MapClickHandler({ onMapClick, onMapRightClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng)
    },
    contextmenu: (e) => {
      if (onMapRightClick) {
        e.originalEvent.preventDefault() // Prevenir el menú contextual del navegador
        onMapRightClick(e.latlng)
      }
    },
  })
  return null
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [ubicaciones, setUbicaciones] = useState([])
  const [selectedUbicacion, setSelectedUbicacion] = useState(null)
  const [sesiones, setSesiones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [inicializando, setInicializando] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [clickedPosition, setClickedPosition] = useState(null)
  const [showAyuda, setShowAyuda] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  useEffect(() => {
    if (selectedUbicacion) {
      cargarSesiones(selectedUbicacion.id)
    }
  }, [selectedUbicacion])

  const cargarDatos = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await ubicacionesAPI.getAll()
      const ubicacionesData = response.data
      setUbicaciones(ubicacionesData)
      
      // No seleccionar automáticamente - mostrar lista de todas las ubicaciones
    } catch (error) {
      console.error('Error cargando ubicaciones:', error)
      if (error.code === 'ERR_NETWORK' || !error.response) {
        setError('No se puede conectar al servidor. Asegúrate de que el backend esté corriendo en http://localhost:8000')
      } else {
        setError('Error al cargar datos: ' + (error.response?.data?.detail || error.message))
      }
    } finally {
      setLoading(false)
    }
  }

  const cargarSesiones = async (ubicacionId) => {
    try {
      const response = await sesionesAPI.getAll(ubicacionId)
      setSesiones(response.data)
    } catch (error) {
      console.error('Error cargando sesiones:', error)
    }
  }

  const handleInicializarDatos = async () => {
    setInicializando(true)
    try {
      const response = await api.post('/api/init-demo')
      alert(response.data.message)
      await cargarDatos()
    } catch (error) {
      alert('Error al inicializar datos: ' + (error.response?.data?.detail || error.message))
    } finally {
      setInicializando(false)
    }
  }

  const handleMarkerClick = (ubicacion) => {
    setSelectedUbicacion(ubicacion)
  }

  const handleMapClick = (latlng) => {
    // Clic izquierdo - no hacer nada por ahora (o puedes agregar funcionalidad)
  }

  const handleMapRightClick = (latlng) => {
    setClickedPosition(latlng)
    setShowModal(true)
  }

  const handleUbicacionCreated = () => {
    cargarDatos()
    setShowModal(false)
    setClickedPosition(null)
  }

  const handleEliminarUbicacion = async (ubicacionId, nombre) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar la ubicación "${nombre}"? Esta acción eliminará también todas sus sesiones y datos asociados. Esta acción no se puede deshacer.`)) {
      return
    }

    try {
      await ubicacionesAPI.delete(ubicacionId)
      alert('Ubicación eliminada exitosamente')
      // Si la ubicación eliminada estaba seleccionada, deseleccionarla
      if (selectedUbicacion && selectedUbicacion.id === ubicacionId) {
        setSelectedUbicacion(null)
        setSesiones([])
      }
      cargarDatos()
    } catch (error) {
      alert('Error al eliminar ubicación: ' + (error.response?.data?.detail || error.message))
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">💧</div>
          <div className="text-xl text-gray-600">Cargando datos...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header con información del proyecto */}
      <div className="bg-gradient-to-r from-aqua-600 to-aqua-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-1">💧 Aqua Analytics Pro</h1>
              <p className="text-aqua-100 text-sm">Sistema de Análisis de Consumo de Agua mediante Cálculo Diferencial e Integral</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowAyuda(true)}
                className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition text-sm font-semibold flex items-center gap-2"
                title="Ayuda y Documentación"
              >
                📚 Ayuda
              </button>
              <div className="text-right text-sm">
                <div className="font-semibold">Proyecto Integral</div>
                <div className="text-aqua-100">MAT-102 - Cálculo Integral</div>
                <div className="text-aqua-100">ITLA</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex flex-1 overflow-hidden">
        {/* Panel lateral - Más espacio */}
        <div className="w-1/2 bg-white shadow-lg overflow-y-auto border-r">
          {error ? (
            <div className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  ⚠️ Error de Conexión
                </h2>
                <p className="text-gray-600 text-sm mb-4">{error}</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="text-sm text-gray-700">
                  <strong>Para solucionar:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Abre una terminal en la carpeta <code className="bg-gray-100 px-1 rounded">backend</code></li>
                    <li>Ejecuta: <code className="bg-gray-100 px-1 rounded">uvicorn app.main:app --reload --port 8000</code></li>
                    <li>Espera a que aparezca "Application startup complete"</li>
                    <li>Recarga esta página</li>
                  </ol>
                </div>
              </div>
            </div>
          ) : selectedUbicacion ? (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={() => setSelectedUbicacion(null)}
                  className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1"
                >
                  ← Todas las ubicaciones
                </button>
                <button
                  onClick={() => handleEliminarUbicacion(selectedUbicacion.id, selectedUbicacion.nombre)}
                  className="px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm flex items-center gap-2"
                >
                  🗑️ Eliminar
                </button>
              </div>
              
              <div className="mb-6">
                <div className="text-4xl mb-3">
                  {tipoIconos[selectedUbicacion.tipo] || '📍'}
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-1">
                  {selectedUbicacion.nombre}
                </h2>
                <p className="text-gray-500 capitalize text-sm">{selectedUbicacion.tipo}</p>
                {selectedUbicacion.direccion && (
                  <p className="text-xs text-gray-400 mt-2">{selectedUbicacion.direccion}</p>
                )}
              </div>

              <SesionesList
                sesiones={sesiones}
                ubicacion={selectedUbicacion}
                onSesionCreated={() => cargarSesiones(selectedUbicacion.id)}
              />
            </div>
          ) : (
            <div className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  📍 Ubicaciones
                </h2>
                <p className="text-gray-500 text-sm">
                  Selecciona una ubicación para ver sus análisis
                </p>
              </div>
              
              {ubicaciones.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📍</div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    No hay ubicaciones
                  </h3>
                  <p className="text-gray-600 text-sm mb-6">
                    Inicializa datos de ejemplo para comenzar
                  </p>
                  <button
                    onClick={handleInicializarDatos}
                    disabled={inicializando}
                    className="px-6 py-3 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition disabled:opacity-50 font-semibold"
                  >
                    {inicializando ? '⏳ Creando datos...' : '🚀 Inicializar Datos de Ejemplo'}
                  </button>
                  <p className="text-xs text-gray-500 mt-4">
                    Esto creará 4 ubicaciones con datos simulados listos para analizar
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {ubicaciones.map((ubicacion) => {
                    const sesionesUbicacion = sesiones.filter(s => s.ubicacion_id === ubicacion.id)
                    return (
                      <div
                        key={ubicacion.id}
                        className="p-4 border border-gray-200 rounded-lg hover:border-aqua-300 hover:bg-aqua-50 transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div 
                            className="flex items-center gap-3 flex-1 cursor-pointer"
                            onClick={() => handleMarkerClick(ubicacion)}
                          >
                            <span className="text-3xl">{tipoIconos[ubicacion.tipo] || '📍'}</span>
                            <div>
                              <div className="font-semibold text-gray-800">{ubicacion.nombre}</div>
                              <div className="text-xs text-gray-500 capitalize">{ubicacion.tipo}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {sesionesUbicacion.length > 0 && (
                              <div className="text-xs text-aqua-600 font-medium">
                                {sesionesUbicacion.length} sesión{sesionesUbicacion.length > 1 ? 'es' : ''}
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEliminarUbicacion(ubicacion.id, ubicacion.nombre)
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition"
                              title="Eliminar ubicación"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mapa - Menos espacio */}
        <div className="w-1/2 relative">
          <MapContainer
            center={[18.4861, -69.9312]} // Santo Domingo
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            className={showModal ? 'pointer-events-auto' : ''}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onMapClick={handleMapClick} onMapRightClick={handleMapRightClick} />
            
            {ubicaciones.map((ubicacion) => (
              <Marker
                key={ubicacion.id}
                position={[ubicacion.lat || 18.4861, ubicacion.lon || -69.9312]}
                eventHandlers={{
                  click: () => handleMarkerClick(ubicacion),
                }}
              >
                <Popup>
                  <div className="text-center">
                    <div className="text-2xl mb-2">{tipoIconos[ubicacion.tipo] || '📍'}</div>
                    <div className="font-bold text-gray-800">{ubicacion.nombre}</div>
                    <div className="text-sm text-gray-600 capitalize mb-2">{ubicacion.tipo}</div>
                    <button
                      onClick={() => handleMarkerClick(ubicacion)}
                      className="px-3 py-1 bg-aqua-500 text-white text-xs rounded hover:bg-aqua-600 transition"
                    >
                      Ver Detalles
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          
          {/* Botón flotante para agregar ubicación */}
          <button
            onClick={() => setShowModal(true)}
            className="absolute top-4 right-4 bg-aqua-500 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-aqua-600 transition z-[1000] flex items-center gap-2"
          >
            <span className="text-xl">+</span>
            <span>Agregar Ubicación</span>
          </button>
          
          {/* Indicador de clic derecho */}
          <div className="absolute top-16 right-4 bg-blue-500 text-white px-3 py-1.5 rounded text-xs shadow-lg z-[999] max-w-xs">
            💡 Clic derecho en el mapa para agregar ubicación
          </div>
        </div>
      </div>

      {/* Modal de nueva ubicación - Popup flotante */}
      {showModal && (
        <UbicacionModal
          initialPosition={clickedPosition}
          onClose={() => {
            setShowModal(false)
            setClickedPosition(null)
          }}
          onCreated={handleUbicacionCreated}
        />
      )}

      {/* Modal de Ayuda */}
      {showAyuda && (
        <AyudaModal onClose={() => setShowAyuda(false)} />
      )}
    </div>
  )
}
