// modelo de usuario para la coleccion en mongo
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
    {
        documento: {
            type: String,
            required: [true, "El documento es obligatorio"],
            trim: true
        },
        nombreCompleto: {
            type: String,
            required: [true, "El nombre es obligatorio"],
            trim: true
        },
        nomuser: {
            type: String,
            required: [true, "El usuario es obligatorio"],
            unique: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "La contrasena es obligatoria"]
        },
        rol: {
            type: String,
            enum: ["Administrador", "Operador"],
            default: "Operador"
        },
        estado: {
            type: String,
            enum: ["Activo", "Inactivo"],
            default: "Activo"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
module.exports = User;
