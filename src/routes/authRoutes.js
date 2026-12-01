// rutas para usuarios y login
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/registro', authController.registro);
router.post('/login', authController.login);
router.get('/usuarios', authController.listarUsuarios);

module.exports = router;
