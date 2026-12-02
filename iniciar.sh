#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

echo "================================================================="
echo "  INICIANDO SISTEMA INTEGRADO PARKONE"
echo "  Evidencia: GA8-220501096-AA1-EV01"
echo "  Aprendiz: Brandon Yair Galvis Diaz - Ficha: 3336118"
echo "================================================================="
echo ""

if [ ! -d "node_modules" ]; then
    echo "Instalando modulos de Node.js..."
    npm install
fi

if [ -d "node_modules/.bin" ]; then
    chmod +x node_modules/.bin/* 2>/dev/null || true
fi

echo "Iniciando servidor en http://localhost:3005/login.html ..."
if command -v xdg-open >/dev/null 2>&1; then
    (sleep 1 && xdg-open "http://localhost:3005/login.html" >/dev/null 2>&1) &
fi

node src/server.js
