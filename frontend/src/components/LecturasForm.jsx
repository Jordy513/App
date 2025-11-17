import React, { useState, useEffect } from 'react'
import { lecturasAPI, importExportAPI } from '../services/api'

export default function LecturasForm({ sesionId, onClose, onSaved }) {
  const [lecturas, setLecturas] = useState([{ tiempo_horas: 0, consumo_litros: 0 }])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    cargarLecturas()
  }, [sesionId])

  const cargarLecturas = async () => {
    try {
      const response = await lecturasAPI.getBySesion(sesionId)
      if (response.data.length > 0) {
        setLecturas(response.data.map(l => ({
          tiempo_horas: l.tiempo_horas,
          consumo_litros: l.consumo_litros,
        })))
      }
    } catch (error) {
      console.error('Error cargando lecturas:', error)
    }
  }

  const handleAddRow = () => {
    const lastTiempo = lecturas[lecturas.length - 1]?.tiempo_horas || 0
    setLecturas([...lecturas, { tiempo_horas: lastTiempo + 0.5, consumo_litros: 0 }])
  }

  const handleDeleteRow = (index) => {
    setLecturas(lecturas.filter((_, i) => i !== index))
  }

  const handleChange = (index, field, value) => {
    const newLecturas = [...lecturas]
    newLecturas[index][field] = parseFloat(value) || 0
    setLecturas(newLecturas)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await lecturasAPI.createBulk(sesionId, lecturas)
      onSaved()
    } catch (error) {
      alert('Error al guardar: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleFileImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setLoading(true)
    try {
      await importExportAPI.importCSV(sesionId, file, 'tiempo_horas', 'consumo_litros')
      await cargarLecturas()
      alert('CSV importado exitosamente')
    } catch (error) {
      alert('Error al importar CSV: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Editar Lecturas</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <label className="px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition cursor-pointer">
            📂 Importar CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
          <button
            onClick={handleAddRow}
            className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            + Agregar Fila
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">Tiempo (h)</th>
                <th className="border p-2">Consumo (L/h)</th>
                <th className="border p-2">Acción</th>
              </tr>
            </thead>
            <tbody>
              {lecturas.map((lectura, index) => (
                <tr key={index}>
                  <td className="border p-2">
                    <input
                      type="number"
                      step="0.1"
                      value={lectura.tiempo_horas}
                      onChange={(e) => handleChange(index, 'tiempo_horas', e.target.value)}
                      className="w-full px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={lectura.consumo_litros}
                      onChange={(e) => handleChange(index, 'consumo_litros', e.target.value)}
                      className="w-full px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => handleDeleteRow(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}

