// rutas para usuarios y login
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken, esAdministrador } = require('../middlewares/authMiddleware');

router.post('/registro', authController.registro);
router.post('/login', authController.login);
router.get('/usuarios', authController.listarUsuarios);
router.delete('/usuarios/:id', verificarToken, esAdministrador, authController.eliminarUsuario);

module.exports = router;
