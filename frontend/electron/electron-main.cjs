// frontend/electron/electron-main.cjs
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Detecta el backend empaquetado correctamente
function resolveBackendExe() {
  if (app.isPackaged) {
    // Ejecutable dentro de app.asar.unpacked
    const exe = process.platform === 'win32' ? 'backend_server.exe' : 'backend_server';
    return path.join(process.resourcesPath, 'app.asar.unpacked', 'electron', 'backend', exe);
  } else {
    // Modo desarrollo
    const exe = process.platform === 'win32' ? 'backend_server.exe' : 'backend_server';
    return path.join(__dirname, 'backend', exe);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'icon.ico')
  });

  // 🔥 Lanzar backend empaquetado
  const backendExe = resolveBackendExe();

  try {
    backendProcess = spawn(backendExe, [], {
      cwd: path.dirname(backendExe),
      detached: false,
      stdio: "ignore"
    });
  } catch (err) {
    console.error("Error iniciando backend:", err);
  }

  // 🔥 Cargar frontend
  if (app.isPackaged) {
    const indexPath = path.join(process.resourcesPath, 'app.asar', 'dist', 'index.html');
    console.log("Cargando index desde:", indexPath);
    mainWindow.loadFile(indexPath);
  } else {
    mainWindow.loadURL('http://localhost:3000');
  }


  mainWindow.on('closed', () => {
    if (backendProcess && !backendProcess.killed) backendProcess.kill();
  });
}

app.whenReady().then(createWindow);

app.on('before-quit', () => {
  if (backendProcess && !backendProcess.killed) backendProcess.kill();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
