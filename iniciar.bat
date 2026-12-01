@echo off
title Servidor ParkOne - SENA ADSO GA8-AA1-EV01
echo =================================================================
echo   INICIANDO SISTEMA INTEGRADO PARKONE
echo   Evidencia: GA8-220501096-AA1-EV01
echo   Aprendiz: Brandon Yair Galvis Diaz - Ficha: 3336118
echo =================================================================
echo.

cd /d "%~dp0"

echo Verificando dependencias instaladas...
if not exist node_modules (
    echo Instalando modulos de Node.js...
    call npm install
)

echo.
echo Iniciando el servidor backend en http://localhost:3005 ...
start http://localhost:3005/login.html
node src/server.js
pause
