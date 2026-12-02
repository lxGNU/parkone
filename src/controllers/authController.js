// controlador para registro, login y listado de usuarios
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

// usuarios de respaldo por si mongo no esta encendido
let usuariosEnMemoria = [
    {
        id: "1",
        documento: "1061723849",
        nombreCompleto: "Brandon Yair Galvis Diaz",
        nomuser: "brandon",
        passwordHash: bcrypt.hashSync("123456", 8),
        rol: "Administrador",
        estado: "Activo"
    },
    {
        id: "2",
        documento: "1061700001",
        nombreCompleto: "Operador de Turno",
        nomuser: "operador",
        passwordHash: bcrypt.hashSync("operador2026", 8),
        rol: "Operador",
        estado: "Activo"
    }
];

function isDbActive() {
    return mongoose.connection.readyState === 1;
}

// registrar un usuario nuevo
exports.registro = async (req, res) => {
    try {
        const { documento, nombreCompleto, nomuser, password, rol } = req.body;

        if (!nomuser || !password) {
            return res.status(400).json({
                ok: false,
                mensaje: "El nombre de usuario y la contrasena son obligatorios"
            });
        }

        // encriptar la clave antes de guardarla
        const passHash = await bcrypt.hash(password, 8);

        if (isDbActive()) {
            try {
                const usuarioExistente = await User.findOne({ nomuser });
                if (usuarioExistente) {
                    return res.status(400).json({
                        ok: false,
                        mensaje: "El nombre de usuario ya se encuentra registrado"
                    });
                }

                const nuevoUser = new User({
                    documento: documento || "S/D",
                    nombreCompleto: nombreCompleto || nomuser,
                    nomuser,
                    password: passHash,
                    rol: rol || "Operador",
                    estado: "Activo"
                });

                await nuevoUser.save();

                return res.status(201).json({
                    ok: true,
                    mensaje: "Usuario registrado con exito en la base de datos",
                    usuario: {
                        id: nuevoUser._id,
                        nomuser: nuevoUser.nomuser,
                        rol: nuevoUser.rol
                    }
                });
            } catch (dbError) {
                // si falla mongo se guarda en memoria
            }
        }

        const existeMem = usuariosEnMemoria.find(u => u.nomuser === nomuser);
        if (existeMem) {
            return res.status(400).json({
                ok: false,
                mensaje: "El nombre de usuario ya se encuentra registrado"
            });
        }

        const nuevoMem = {
            id: String(Date.now()),
            documento: documento || "S/D",
            nombreCompleto: nombreCompleto || nomuser,
            nomuser,
            passwordHash: passHash,
            rol: rol || "Operador",
            estado: "Activo"
        };
        usuariosEnMemoria.push(nuevoMem);

        return res.status(201).json({
            ok: true,
            mensaje: "Usuario registrado exitosamente",
            usuario: {
                id: nuevoMem.id,
                nomuser: nuevoMem.nomuser,
                rol: nuevoMem.rol
            }
        });
    } catch (err) {
        return res.status(500).json({
            ok: false,
            mensaje: "Error interno al registrar usuario",
            error: err.message
        });
    }
};

// iniciar sesion y devolver el token
exports.login = async (req, res) => {
    try {
        const { nomuser, password } = req.body;

        if (!nomuser || !password) {
            return res.status(400).json({
                ok: false,
                mensaje: "Error en la autenticación"
            });
        }

        let usuarioValido = null;
        let passwordCoincide = false;

        if (isDbActive()) {
            try {
                const usuarioBD = await User.findOne({ nomuser });
                if (usuarioBD) {
                    usuarioValido = {
                        id: usuarioBD._id,
                        documento: usuarioBD.documento,
                        nombreCompleto: usuarioBD.nombreCompleto,
                        nomuser: usuarioBD.nomuser,
                        rol: usuarioBD.rol
                    };
                    passwordCoincide = await bcrypt.compare(password, usuarioBD.password);
                }
            } catch (e) {}
        }

        // buscar en la lista local si no estaba en mongo
        if (!usuarioValido) {
            const userMem = usuariosEnMemoria.find(u => u.nomuser === nomuser || u.documento === nomuser);
            if (userMem) {
                usuarioValido = {
                    id: userMem.id,
                    documento: userMem.documento,
                    nombreCompleto: userMem.nombreCompleto,
                    nomuser: userMem.nomuser,
                    rol: userMem.rol
                };
                passwordCoincide = await bcrypt.compare(password, userMem.passwordHash);
            }
        }

        if (!usuarioValido || !passwordCoincide) {
            return res.status(401).json({
                ok: false,
                mensaje: "Error en la autenticación"
            });
        }

        // crear token de sesion por 8 horas
        const token = jwt.sign(
            {
                id: usuarioValido.id,
                nomuser: usuarioValido.nomuser,
                rol: usuarioValido.rol
            },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        return res.status(200).json({
            ok: true,
            mensaje: "Autenticación satisfactoria",
            token,
            usuario: usuarioValido
        });
    } catch (err) {
        return res.status(500).json({
            ok: false,
            mensaje: "Error en el servidor al iniciar sesion"
        });
    }
};

// traer todos los usuarios sin mostrar la clave
exports.listarUsuarios = async (req, res) => {
    try {
        if (isDbActive()) {
            try {
                const usuarios = await User.find({}, '-password');
                if (usuarios && usuarios.length > 0) {
                    return res.json({ ok: true, usuarios });
                }
            } catch (e) {}
        }

        const lista = usuariosEnMemoria.map(u => ({
            id: u.id,
            documento: u.documento,
            nombreCompleto: u.nombreCompleto,
            nomuser: u.nomuser,
            rol: u.rol,
            estado: u.estado
        }));

        return res.json({ ok: true, usuarios: lista });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};

// eliminar un usuario por id
exports.eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ ok: false, mensaje: "Debe indicar el ID del usuario" });
        }

        if (req.usuario && String(req.usuario.id) === String(id)) {
            return res.status(400).json({ ok: false, mensaje: "No puedes eliminar tu propio usuario en sesion" });
        }

        let eliminado = false;

        if (isDbActive()) {
            try {
                const resBD = await User.findByIdAndDelete(id);
                if (resBD) eliminado = true;
            } catch (e) {}
        }

        const antes = usuariosEnMemoria.length;
        usuariosEnMemoria = usuariosEnMemoria.filter(u => String(u.id) !== String(id));
        if (usuariosEnMemoria.length < antes) {
            eliminado = true;
        }

        if (!eliminado) {
            return res.status(404).json({ ok: false, mensaje: "Usuario no encontrado" });
        }

        return res.json({ ok: true, mensaje: "Usuario eliminado correctamente" });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};
