// modelo de tarifas por tipo de vehiculo
const mongoose = require('mongoose');

const TarifaSchema = new mongoose.Schema(
    {
        tipoVehiculo: {
            type: String,
            required: true,
            unique: true,
            enum: ["carro", "moto", "camioneta", "bicicleta"]
        },
        valorHora: {
            type: Number,
            required: true,
            min: 0
        },
        valorDia: {
            type: Number,
            default: 0
        },
        valorMes: {
            type: Number,
            default: 0
        },
        descripcion: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const Tarifa = mongoose.models.Tarifa || mongoose.model("Tarifa", TarifaSchema);
module.exports = Tarifa;
