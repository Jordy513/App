# 🚀 Instrucciones Rápidas de Inicio

## Paso 1: Iniciar el Backend

Abre una terminal y ejecuta:

```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Espera a ver este mensaje:**
```
✅ Datos de demostración creados:
   - 4 ubicaciones
   - 4 sesiones
Application startup complete.
```

## Paso 2: Iniciar el Frontend

Abre **otra terminal** y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

## Paso 3: Abrir la Aplicación

Abre tu navegador en: **http://localhost:3000**

## ✅ ¿Qué deberías ver?

1. **Mapa** con 4 marcadores (🏠 Residencial, 🏢 Comercial, 🏭 Industrial, 🏨 Hotel)
2. **Panel lateral** con la lista de ubicaciones
3. **Click en cualquier ubicación** para ver sus sesiones
4. **Click en "Analizar"** para ver gráficas y cálculos matemáticos

## 🔧 Si no ves los marcadores:

1. Verifica que el backend esté corriendo (deberías ver el mensaje de datos creados)
2. Si no aparecen datos, click en el botón **"🚀 Inicializar Datos de Ejemplo"** en el panel lateral
3. Recarga la página

## 📊 Para ver análisis:

1. Click en una ubicación del mapa o del panel
2. Click en el botón **"Analizar"** de cualquier sesión
3. Verás:
   - Gráfica interactiva con datos y función ajustada
   - Cálculos matemáticos (función, derivada, integral)
   - Estadísticas
   - Botón para recomendaciones con IA

## 🆘 Problemas Comunes

### "No se puede conectar al servidor"
- Asegúrate de que el backend esté corriendo en el puerto 8000
- Verifica que veas "Application startup complete" en la terminal del backend

### "No hay ubicaciones"
- Click en "🚀 Inicializar Datos de Ejemplo"
- O verifica que el backend haya creado los datos al iniciar

### Las gráficas no aparecen
- Asegúrate de que la sesión tenga al menos 3 lecturas
- Click en "Simular" para generar datos si no los hay

