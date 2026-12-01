// middleware para revisar el token jwt y el rol del usuario
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secreto_sena_adso_parkone_2026';

// revisa si la peticion trae un token valido
function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'] || req.headers['x-access-token'];

    if (!authHeader) {
        return res.status(401).json({
            ok: false,
            mensaje: "Acceso no autorizado: falta el token"
        });
    }

    try {
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            ok: false,
            mensaje: "Token invalido o vencido"
        });
    }
}

// revisa que el usuario sea administrador
function esAdministrador(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'Administrador') {
        return res.status(403).json({
            ok: false,
            mensaje: "Solo el administrador puede hacer esto"
        });
    }
    next();
}

module.exports = {
    verificarToken,
    esAdministrador,
    JWT_SECRET
};
