// rutas para consultar y editar tarifas
const express = require('express');
const router = express.Router();
const tarifaController = require('../controllers/tarifaController');

router.get('/', tarifaController.listarTarifas);
router.put('/', tarifaController.actualizarTarifa);

module.exports = router;
