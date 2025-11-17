# 📦 Guía para Convertir Aqua Analytics Pro a .exe

Esta guía te ayudará a convertir la aplicación web en un ejecutable (.exe) para Windows.

## 🎯 Opciones Disponibles

### Opción 1: Usar Electron (Recomendado)

Electron permite empaquetar la aplicación React como una aplicación de escritorio.

#### Paso 1: Instalar Electron

```bash
cd frontend
npm install --save-dev electron electron-builder
```

#### Paso 2: Crear archivo `electron-main.js`

Crea un archivo `electron-main.js` en la carpeta `frontend`:

```javascript
const { app, BrowserWindow } = require('electron')
const path = require('path')
const { spawn } = require('child_process')

let mainWindow
let backendProcess

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'icon.ico') // Opcional: agrega un icono
  })

  // Iniciar backend
  const backendPath = path.join(__dirname, '..', 'backend')
  backendProcess = spawn('python', ['-m', 'uvicorn', 'app.main:app', '--port', '8000'], {
    cwd: backendPath,
    shell: true
  })

  // Esperar a que el backend esté listo
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000')
  }, 3000)

  mainWindow.on('closed', () => {
    if (backendProcess) {
      backendProcess.kill()
    }
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill()
  }
})
```

#### Paso 3: Actualizar `package.json`

Agrega estas configuraciones en `frontend/package.json`:

```json
{
  "main": "electron-main.js",
  "scripts": {
    "electron": "electron .",
    "build-electron": "npm run build && electron-builder",
    "dist": "electron-builder --publish=never"
  },
  "build": {
    "appId": "com.aquaanalytics.pro",
    "productName": "Aqua Analytics Pro",
    "directories": {
      "output": "dist"
    },
    "files": [
      "dist/**/*",
      "electron-main.js",
      "../backend/**/*",
      "!../backend/venv/**/*",
      "!../backend/**/__pycache__/**/*"
    ],
    "win": {
      "target": "nsis",
      "icon": "icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

#### Paso 4: Construir el ejecutable

```bash
cd frontend
npm run build
npm run dist
```

El ejecutable estará en `frontend/dist/`.

---

### Opción 2: Usar PyInstaller (Backend + Frontend empaquetado)

Esta opción empaqueta todo en un solo ejecutable Python.

#### Paso 1: Instalar PyInstaller

```bash
cd backend
pip install pyinstaller
```

#### Paso 2: Crear script launcher

Crea `backend/launcher.py`:

```python
import subprocess
import sys
import os
import webbrowser
import time
import threading
from pathlib import Path

def start_backend():
    """Iniciar servidor FastAPI"""
    backend_dir = Path(__file__).parent
    os.chdir(backend_dir)
    subprocess.run([sys.executable, "-m", "uvicorn", "app.main:app", "--port", "8000"])

def start_frontend():
    """Iniciar servidor React"""
    frontend_dir = Path(__file__).parent.parent / "frontend"
    os.chdir(frontend_dir)
    subprocess.run(["npm", "run", "dev"])

def open_browser():
    """Abrir navegador después de 5 segundos"""
    time.sleep(5)
    webbrowser.open("http://localhost:3000")

if __name__ == "__main__":
    # Iniciar backend en hilo separado
    backend_thread = threading.Thread(target=start_backend, daemon=True)
    backend_thread.start()
    
    # Abrir navegador
    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()
    
    # Iniciar frontend (bloquea)
    start_frontend()
```

#### Paso 3: Crear spec file para PyInstaller

```bash
cd backend
pyinstaller --name="AquaAnalyticsPro" --onefile --windowed launcher.py
```

---

### Opción 3: Usar Auto-py-to-exe (Más fácil)

#### Paso 1: Instalar Auto-py-to-exe

```bash
pip install auto-py-to-exe
```

#### Paso 2: Ejecutar

```bash
auto-py-to-exe
```

En la interfaz gráfica:
1. Selecciona `launcher.py`
2. Elige "One File"
3. Elige "Window Based"
4. Agrega los archivos necesarios
5. Click en "Convert"

---

## ⚠️ Consideraciones Importantes

### 1. Incluir Dependencias

Asegúrate de incluir:
- ✅ Backend completo (carpeta `app/`)
- ✅ Base de datos SQLite (si existe)
- ✅ Todas las dependencias Python
- ✅ Frontend compilado (`dist/`)

### 2. Python Embeddable (Recomendado para distribución)

Para distribuir sin requerir Python instalado:

1. Descarga Python Embeddable desde python.org
2. Inclúyelo en el empaquetado
3. Configura PyInstaller para usarlo

### 3. Base de Datos

La base de datos SQLite se creará automáticamente en el directorio de ejecución. Considera:
- Incluir una base de datos inicial con datos de ejemplo
- O crear la base de datos al primer inicio

### 4. Icono de la Aplicación

Crea un archivo `icon.ico` (256x256 o 512x512) y colócalo en:
- `frontend/icon.ico` (para Electron)
- `backend/icon.ico` (para PyInstaller)

---

## 🚀 Script de Construcción Automática

Crea `build-exe.bat` en la raíz del proyecto:

```batch
@echo off
echo Construyendo Aqua Analytics Pro...

REM Construir frontend
cd frontend
call npm run build
cd ..

REM Construir backend con PyInstaller
cd backend
call pyinstaller --name="AquaAnalyticsPro" --onefile --windowed --add-data "app;app" launcher.py
cd ..

echo ¡Construcción completada!
pause
```

---

## 📝 Notas Finales

- **Electron** es mejor para aplicaciones de escritorio nativas
- **PyInstaller** es más simple pero requiere Python en el sistema
- Considera usar **Inno Setup** o **NSIS** para crear instaladores profesionales
- Prueba el ejecutable en una máquina limpia antes de distribuir

---

## 🆘 Solución de Problemas

### Error: "No se encuentra el módulo"
- Asegúrate de incluir todos los módulos en el empaquetado
- Usa `--hidden-import` en PyInstaller

### Error: "Backend no inicia"
- Verifica que todas las dependencias estén incluidas
- Revisa las rutas relativas en el código

### Error: "Frontend no carga"
- Verifica que el build de React esté completo
- Asegúrate de que las rutas estén correctas

---

**¡Buena suerte con tu empaquetado!** 🎉

