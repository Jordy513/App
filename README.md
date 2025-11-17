# 💧 Aqua Analytics Pro

Sistema avanzado de análisis de consumo de agua con cálculo diferencial e integral.

## 🚀 Características

- **Mapa interactivo** con ubicaciones pre-cargadas (Leaflet)
- **Análisis matemático** completo (ajuste polinómico, derivadas, integrales)
- **Visualizaciones** interactivas con Plotly.js
- **Recomendaciones inteligentes** con IA (opcional)
- **Importación/Exportación** CSV y PDF
- **Simulación automática** de patrones de consumo
- **API REST** completa (FastAPI)
- **Base de datos** SQL normalizada (SQLite/PostgreSQL)

## 📋 Requisitos

- Python 3.9+
- Node.js 18+
- npm o yarn

## 🛠️ Instalación

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## ▶️ Ejecución

### 1. Iniciar Backend

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

El API estará disponible en: http://localhost:8000

**Nota:** Al iniciar por primera vez, el sistema creará automáticamente datos de ejemplo (4 ubicaciones con sesiones y lecturas).

### 2. Iniciar Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en: http://localhost:3000

## 🎯 Uso

1. **Ver ubicaciones**: Al abrir la app, verás un mapa con ubicaciones pre-cargadas
2. **Seleccionar ubicación**: Click en un marcador o en la lista del panel lateral
3. **Ver análisis**: Click en "Analizar" en cualquier sesión para ver gráficas y cálculos matemáticos
4. **Recomendaciones**: Usa el botón "🤖 Recomendaciones" para obtener sugerencias de mejora
5. **Exportar**: Descarga reportes en PDF o CSV

## 📐 Análisis Matemático

El sistema realiza:
- **Ajuste polinómico** (por defecto cuadrático)
- **Cálculo de derivadas** (analítico para polinomios)
- **Integración numérica** (método del trapecio)
- **Integración analítica** (para polinomios)
- **Detección de extremos** (máximos y mínimos)
- **Estadísticas descriptivas**

## 🤖 Recomendaciones con IA

Para usar recomendaciones con IA (OpenAI):

1. Obtén una API key de OpenAI
2. Configura la variable de entorno:
   ```bash
   export OPENAI_API_KEY=tu-api-key-aqui
   ```
3. En la vista de análisis, activa el checkbox "Usar IA"

**Nota:** Sin API key, el sistema generará recomendaciones básicas basadas en estadísticas.

## 🗄️ Base de Datos

Por defecto usa SQLite (`aqua_analytics.db` en el directorio backend). 

Para usar PostgreSQL:

1. Crea una base de datos PostgreSQL
2. Configura la variable de entorno:
   ```bash
   export DATABASE_URL=postgresql://user:password@localhost/aqua_analytics
   ```

## 📚 Documentación API

Una vez ejecutando el backend, visita:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🏗️ Estructura del Proyecto

```
.
├── backend/
│   ├── app/
│   │   ├── main.py          # Aplicación FastAPI
│   │   ├── database.py      # Configuración DB
│   │   ├── models.py        # Modelos SQLAlchemy
│   │   ├── schemas.py       # Schemas Pydantic
│   │   ├── analizador.py    # Lógica de análisis
│   │   ├── generadores.py   # Generadores de patrones
│   │   ├── init_data.py     # Script de inicialización
│   │   └── routers/         # Endpoints REST
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # Páginas principales
│   │   ├── components/     # Componentes React
│   │   └── services/       # Servicios API
│   └── package.json
└── README.md
```

## 🔧 Solución de Problemas

### Error de conexión al backend

1. Verifica que el backend esté corriendo en el puerto 8000
2. Revisa la consola del navegador para ver errores específicos
3. Asegúrate de que CORS esté configurado correctamente

### No se ven las gráficas

1. Verifica que haya datos en la sesión (al menos 3 lecturas)
2. Revisa la consola del navegador para errores de JavaScript
3. Asegúrate de que Plotly.js esté instalado correctamente

### Datos de ejemplo no aparecen

1. Elimina el archivo `aqua_analytics.db` si existe
2. Reinicia el backend para que se ejecute `init_data.py`

## 📝 Licencia

Proyecto académico - ITLA

## 👥 Créditos

Desarrollado para el proyecto de Cálculo Integral (MAT-102) - ITLA
