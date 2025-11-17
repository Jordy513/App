# backend/launcher.py
import subprocess
import sys
import os

# Asegúrate de usar rutas relativas al exe cuando PyInstaller lo empaquete
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def main():
    # Ejecuta uvicorn usando el intérprete embebido (sys.executable) si se empaqueta con PyInstaller
    # Si estás en desarrollo y no usas PyInstaller, intenta usar "python -m uvicorn ..."
    try:
        # Ejecuta uvicorn como módulo con el intérprete actual
        # Ajusta el host/port si necesitas otro
        subprocess.run([sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"], check=True)
    except Exception as e:
        print("Error al arrancar uvicorn:", e)
        raise

if __name__ == "__main__":
    main()
