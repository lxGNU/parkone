// configuracion principal de express
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const vehiculoRoutes = require('./routes/vehiculoRoutes');
const tarifaRoutes = require('./routes/tarifaRoutes');

const app = express();

// middlewares para leer json y permitir peticiones del navegador
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// carpeta donde estan las paginas html, css y js
app.use(express.static(path.join(__dirname, '../public')));

// rutas de la api
app.use('/api/auth', authRoutes);
app.use('/api/vehiculos', vehiculoRoutes);
app.use('/api/tarifas', tarifaRoutes);

// rutas directas de /login y /registro
app.use('/', authRoutes);

// ruta para revisar si el servidor esta corriendo
app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        nombre: "ParkOne API",
        version: "1.0.0",
        estado: "En linea"
    });
});

module.exports = app;
