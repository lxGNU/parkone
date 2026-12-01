// controlador para ver y cambiar las tarifas del parqueadero
const mongoose = require('mongoose');
const Tarifa = require('../models/Tarifa');

let tarifasMemoria = [
    { tipoVehiculo: "carro", valorHora: 3500, valorDia: 25000, valorMes: 150000, descripcion: "Automovil particular o taxi" },
    { tipoVehiculo: "moto", valorHora: 1800, valorDia: 12000, valorMes: 70000, descripcion: "Motocicletas" },
    { tipoVehiculo: "camioneta", valorHora: 4500, valorDia: 32000, valorMes: 190000, descripcion: "Camionetas y camperos" },
    { tipoVehiculo: "bicicleta", valorHora: 800, valorDia: 5000, valorMes: 30000, descripcion: "Bicicletas y patinetas" }
];

// listar tarifas
exports.listarTarifas = async (req, res) => {
    try {
        if (mongoose.connection.readyState === 1) {
            try {
                const tarifasBD = await Tarifa.find();
                if (tarifasBD && tarifasBD.length > 0) {
                    return res.json({ ok: true, tarifas: tarifasBD });
                }
            } catch (e) {}
        }

        return res.json({ ok: true, tarifas: tarifasMemoria });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};

// actualizar el precio de un tipo de vehiculo
exports.actualizarTarifa = async (req, res) => {
    try {
        const { tipoVehiculo, valorHora, valorDia, valorMes } = req.body;

        if (!tipoVehiculo || valorHora === undefined) {
            return res.status(400).json({
                ok: false,
                mensaje: "Falta el tipo de vehiculo o el valor por hora"
            });
        }

        const tipoLimpio = tipoVehiculo.toLowerCase();

        if (mongoose.connection.readyState === 1) {
            try {
                await Tarifa.findOneAndUpdate(
                    { tipoVehiculo: tipoLimpio },
                    { valorHora, valorDia, valorMes },
                    { upsert: true, new: true }
                );
            } catch (e) {}
        }

        const item = tarifasMemoria.find(t => t.tipoVehiculo === tipoLimpio);
        if (item) {
            item.valorHora = Number(valorHora);
            if (valorDia !== undefined) item.valorDia = Number(valorDia);
            if (valorMes !== undefined) item.valorMes = Number(valorMes);
        }

        return res.json({
            ok: true,
            mensaje: `Tarifa de ${tipoLimpio} actualizada`,
            tarifaActualizada: { tipoVehiculo: tipoLimpio, valorHora, valorDia, valorMes }
        });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};
