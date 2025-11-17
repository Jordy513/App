import React from 'react'

export default function AyudaModal({ onClose }) {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-[2000] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-aqua-500 text-white px-6 py-4 rounded-t-lg flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-2xl font-bold">📚 Ayuda y Documentación</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-3xl leading-none w-8 h-8 flex items-center justify-center rounded hover:bg-aqua-600 transition"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
        
        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* Sección 1: Inicio Rápido */}
          <section>
            <h3 className="text-xl font-bold text-aqua-700 mb-3">🚀 Inicio Rápido</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>1. Ver ubicaciones:</strong> Al abrir la app, verás un mapa con todas las ubicaciones disponibles.</p>
              <p><strong>2. Seleccionar ubicación:</strong> Haz clic en un marcador del mapa o en la lista del panel lateral.</p>
              <p><strong>3. Crear sesión:</strong> Selecciona una ubicación y haz clic en "+ Nueva Sesión".</p>
              <p><strong>4. Agregar datos:</strong> Puedes ingresar datos manualmente o generar una simulación automática.</p>
              <p><strong>5. Analizar:</strong> Haz clic en "Analizar" para ver gráficas y cálculos matemáticos completos.</p>
            </div>
          </section>

          {/* Sección 2: Tipos de Ubicación */}
          <section>
            <h3 className="text-xl font-bold text-aqua-700 mb-3">🏠 Tipos de Ubicación</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>🏡 Vivienda Promedio:</strong> Casa individual pequeña (consumo bajo: ~5-20 L/h)</p>
              <p><strong>🏘️ Vivienda Grande:</strong> Casa individual grande (consumo medio: ~12-32 L/h)</p>
              <p><strong>🏠 Residencial (Complejo):</strong> Complejo de casas (consumo medio-alto: ~25-55 L/h)</p>
              <p><strong>🏢 Comercial:</strong> Centros comerciales, tiendas (consumo medio-alto: ~8-53 L/h)</p>
              <p><strong>🏭 Industrial:</strong> Fábricas, plantas (consumo alto: ~35-75 L/h)</p>
              <p><strong>🏨 Hotel:</strong> Hoteles, hospedajes (consumo medio-alto: ~20-55 L/h)</p>
            </div>
          </section>

          {/* Sección 3: Análisis Matemático */}
          <section>
            <h3 className="text-xl font-bold text-aqua-700 mb-3">📐 Análisis Matemático</h3>
            <div className="space-y-2 text-gray-700">
              <p>El sistema realiza análisis completo usando cálculo diferencial e integral:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li><strong>Ajuste polinómico:</strong> Aproxima los datos con una función polinómica (por defecto cuadrática)</li>
                <li><strong>Derivadas:</strong> Calcula f'(t) para encontrar máximos locales (horas de mayor consumo)</li>
                <li><strong>Integrales numéricas:</strong> Usa el método del trapecio para calcular el consumo total</li>
                <li><strong>Integrales analíticas:</strong> Calcula la antiderivada del polinomio para obtener el consumo total</li>
                <li><strong>Máximos y mínimos:</strong> Detecta los puntos críticos usando derivadas</li>
                <li><strong>Estadísticas:</strong> Media, mediana, desviación estándar, etc.</li>
              </ul>
            </div>
          </section>

          {/* Sección 4: Funcionalidades */}
          <section>
            <h3 className="text-xl font-bold text-aqua-700 mb-3">⚙️ Funcionalidades</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>📊 Simulación:</strong> Genera datos simulados realistas según el tipo de ubicación.</p>
              <p><strong>📥 Importar CSV:</strong> Importa datos desde archivos CSV con mapeo de columnas.</p>
              <p><strong>📤 Exportar PDF:</strong> Descarga reportes completos en formato PDF.</p>
              <p><strong>🤖 Recomendaciones:</strong> Obtén sugerencias inteligentes para optimizar el consumo.</p>
              <p><strong>🗺️ Mapa interactivo:</strong> Visualiza ubicaciones en un mapa, clic derecho para agregar nuevas.</p>
            </div>
          </section>

          {/* Sección 5: Consejos */}
          <section>
            <h3 className="text-xl font-bold text-aqua-700 mb-3">💡 Consejos</h3>
            <div className="space-y-2 text-gray-700">
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Necesitas al menos 3 lecturas para realizar un análisis</li>
                <li>Los datos se guardan automáticamente en la base de datos</li>
                <li>Puedes eliminar ubicaciones y sesiones haciendo clic en el icono 🗑️</li>
                <li>Las simulaciones generan datos realistas con variaciones aleatorias</li>
                <li>El R² indica qué tan bien se ajusta la función a los datos (más cercano a 1 = mejor ajuste)</li>
              </ul>
            </div>
          </section>

          {/* Sección 6: Información del Proyecto */}
          <section className="bg-aqua-50 p-4 rounded-lg border border-aqua-200">
            <h3 className="text-xl font-bold text-aqua-700 mb-3">📋 Información del Proyecto</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>Proyecto:</strong> Aqua Analytics Pro</p>
              <p><strong>Materia:</strong> MAT-102 - Cálculo Integral</p>
              <p><strong>Institución:</strong> ITLA</p>
              <p><strong>Versión:</strong> 2.0.0</p>
              <p className="text-sm text-gray-600 mt-4">
                Sistema de análisis de consumo de agua mediante cálculo diferencial e integral.
                Desarrollado para demostrar la aplicación práctica de conceptos matemáticos avanzados.
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-lg border-t">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-aqua-500 text-white rounded-lg hover:bg-aqua-600 transition font-semibold"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

