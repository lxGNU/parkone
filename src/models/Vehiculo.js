// modelo para guardar entradas y salidas de vehiculos
const mongoose = require('mongoose');

const VehiculoSchema = new mongoose.Schema(
    {
        placa: {
            type: String,
            required: [true, "La placa es obligatoria"],
            uppercase: true,
            trim: true
        },
        tipo: {
            type: String,
            required: true,
            enum: ["carro", "moto", "camioneta", "bicicleta"],
            default: "carro"
        },
        propietario: {
            type: String,
            default: "Particular",
            trim: true
        },
        telefono: {
            type: String,
            default: "N/A",
            trim: true
        },
        observaciones: {
            type: String,
            default: "Sin novedades",
            trim: true
        },
        fechaIngreso: {
            type: Date,
            default: Date.now
        },
        fechaSalida: {
            type: Date,
            default: null
        },
        minutosPermanencia: {
            type: Number,
            default: 0
        },
        valorPagado: {
            type: Number,
            default: 0
        },
        estado: {
            type: String,
            enum: ["Dentro", "Liquidado", "Cancelado"],
            default: "Dentro"
        },
        numeroTicket: {
            type: String,
            default: () => "TK-" + Math.floor(100000 + Math.random() * 900000)
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const Vehiculo = mongoose.models.Vehiculo || mongoose.model("Vehiculo", VehiculoSchema);
module.exports = Vehiculo;
