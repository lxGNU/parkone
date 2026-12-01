// rutas del modulo de parqueadero
const express = require('express');
const router = express.Router();
const vehiculoController = require('../controllers/vehiculoController');

router.post('/ingreso', vehiculoController.registrarIngreso);
router.get('/', vehiculoController.listarVehiculos);
router.post('/liquidar', vehiculoController.liquidarSalida);
router.get('/estadisticas', vehiculoController.obtenerEstadisticas);

module.exports = router;
