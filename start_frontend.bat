@echo off
echo ========================================
echo  RAG Frontend - Atlantico
echo ========================================
echo.

echo Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js no encontrado. Por favor instale Node.js desde:
    echo https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js encontrado

echo.
echo Verificando dependencias...
if not exist "node_modules" (
    echo 📦 Instalando dependencias de npm...
    npm install
    if errorlevel 1 (
        echo ❌ Error instalando dependencias
        pause
        exit /b 1
    )
)

echo ✓ Dependencias verificadas

echo.
echo 🚀 Iniciando aplicacion React...
echo.
echo Frontend disponible en: http://localhost:3000
echo.

npm start