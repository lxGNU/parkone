# ParkOne - Integración de Módulos (GA8-220501096-AA1-EV01)

Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software (ADSO).  
Aprendiz: Brandon Yair Galvis Diaz  
Ficha: 3336118  
SENA Regional Cauca - Popayán

## Qué contiene este proyecto
Aplicación web de gestión de parqueadero que integra el frontend (HTML, CSS y JavaScript) con el backend API REST (Node.js, Express y MongoDB).

Módulos incluidos:
- **Autenticación y usuarios:** registro, login con contraseñas encriptadas (`bcryptjs`) y token `JWT`.
- **Control de parqueadero:** entrada de vehículos, validación de placas repetidas, cobro según tiempo y ticket de salida.
- **Tarifas:** consulta y edición de valores por hora para carro, moto, camioneta y bicicleta.
- **Dashboard:** vista de cupos ocupados, libres y dinero recaudado.
- **Pruebas unitarias:** 16 pruebas con Jest.

## Cómo ejecutarlo
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor:
   ```bash
   npm start
   ```
3. Abrir en el navegador: `http://localhost:3005`
4. Ejecutar las pruebas unitarias:
   ```bash
   npm test
   ```

## Usuarios de prueba
- Administrador: `brandon` / `123456`
- Operador: `operador` / `operador2026`

## Repositorio GitHub
https://github.com/lxGNU/parkone
