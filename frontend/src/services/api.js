import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Manejo de errores global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK' || !error.response) {
      console.error('Error de conexión:', error.message)
      // No mostrar alert aquí, dejar que cada componente maneje el error
    }
    return Promise.reject(error)
  }
)

// Ubicaciones
export const ubicacionesAPI = {
  getAll: () => api.get('/api/ubicaciones'),
  getById: (id) => api.get(`/api/ubicaciones/${id}`),
  create: (data) => api.post('/api/ubicaciones', data),
  update: (id, data) => api.put(`/api/ubicaciones/${id}`, data),
  delete: (id) => api.delete(`/api/ubicaciones/${id}`),
}

// Sesiones
export const sesionesAPI = {
  getAll: (ubicacionId) => 
    api.get('/api/sesiones', { params: ubicacionId ? { ubicacion_id: ubicacionId } : {} }),
  getById: (id) => api.get(`/api/sesiones/${id}`),
  create: (data) => api.post('/api/sesiones', data),
  delete: (id) => api.delete(`/api/sesiones/${id}`),
}

// Lecturas
export const lecturasAPI = {
  getBySesion: (sesionId) => api.get(`/api/lecturas/sesion/${sesionId}`),
  createBulk: (sesionId, lecturas) => 
    api.post(`/api/lecturas/sesion/${sesionId}`, { lecturas }),
  delete: (id) => api.delete(`/api/lecturas/${id}`),
}

// Análisis
export const analisisAPI = {
  analizar: (sesionId, grado = 2) => 
    api.post(`/api/analizar/${sesionId}`, null, { params: { grado } }),
  getResult: (sesionId) => api.get(`/api/analizar/${sesionId}/result`),
}

// Import/Export
export const importExportAPI = {
  importCSV: (sesionId, file, tiempoCol, consumoCol) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('tiempo_col', tiempoCol)
    formData.append('consumo_col', consumoCol)
    return api.post(`/api/import/csv?sesion_id=${sesionId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  generarSimulacion: (sesionId, horas = 24, intervalo = 0.5, variante = "promedio") =>
    api.post(`/api/sesiones/${sesionId}/simular`, null, {
      params: { horas, intervalo, variante },
    }),
}

// Recomendaciones
export const recomendacionesAPI = {
  obtener: (sesionId, usarIA = true) =>
    api.post('/api/recomendaciones', { sesion_id: sesionId, usar_ia: usarIA }),
}

// Inicialización
export const initAPI = {
  inicializarDemo: () => api.post('/api/init-demo'),
}

export default api
