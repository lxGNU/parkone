// controlador para ver, crear y cambiar las tarifas del parqueadero
const mongoose = require('mongoose');
const Tarifa = require('../models/Tarifa');

let tarifasMemoria = [
    { tipoVehiculo: "carro", valorHora: 3500, valorDia: 25000, valorMes: 150000, descripcion: "Automovil particular o taxi" },
    { tipoVehiculo: "moto", valorHora: 1800, valorDia: 12000, valorMes: 70000, descripcion: "Motocicletas" },
    { tipoVehiculo: "camioneta", valorHora: 4500, valorDia: 32000, valorMes: 190000, descripcion: "Camionetas y camperos" },
    { tipoVehiculo: "bicicleta", valorHora: 800, valorDia: 5000, valorMes: 30000, descripcion: "Bicicletas y patinetas" }
];

// devuelve un objeto tipo { carro: 3500, moto: 1800, ... } para usarlo al cobrar
exports.obtenerMapaTarifas = async () => {
    let lista = tarifasMemoria;
    if (mongoose.connection.readyState === 1) {
        try {
            const tarifasBD = await Tarifa.find();
            if (tarifasBD && tarifasBD.length > 0) {
                lista = tarifasBD;
            }
        } catch (e) {}
    }

    const mapa = {};
    lista.forEach(t => {
        mapa[t.tipoVehiculo.toLowerCase()] = Number(t.valorHora);
    });
    return mapa;
};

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

// crear una tarifa nueva para otro tipo de vehiculo
exports.crearTarifa = async (req, res) => {
    try {
        const { tipoVehiculo, valorHora, valorDia, valorMes, descripcion } = req.body;

        if (!tipoVehiculo || valorHora === undefined) {
            return res.status(400).json({
                ok: false,
                mensaje: "El tipo de vehiculo y el valor por hora son obligatorios"
            });
        }

        const tipoLimpio = tipoVehiculo.toLowerCase().trim();
        const nuevaTarifa = {
            tipoVehiculo: tipoLimpio,
            valorHora: Number(valorHora),
            valorDia: Number(valorDia) || 0,
            valorMes: Number(valorMes) || 0,
            descripcion: (descripcion || "").trim()
        };

        if (mongoose.connection.readyState === 1) {
            try {
                const existe = await Tarifa.findOne({ tipoVehiculo: tipoLimpio });
                if (existe) {
                    return res.status(400).json({
                        ok: false,
                        mensaje: `Ya existe una tarifa para ${tipoLimpio}`
                    });
                }
                const doc = new Tarifa(nuevaTarifa);
                await doc.save();
                return res.status(201).json({
                    ok: true,
                    mensaje: `Tarifa para ${tipoLimpio} creada`,
                    tarifa: doc
                });
            } catch (e) {}
        }

        const existeMem = tarifasMemoria.find(t => t.tipoVehiculo === tipoLimpio);
        if (existeMem) {
            return res.status(400).json({
                ok: false,
                mensaje: `Ya existe una tarifa para ${tipoLimpio}`
            });
        }

        tarifasMemoria.push(nuevaTarifa);
        return res.status(201).json({
            ok: true,
            mensaje: `Tarifa para ${tipoLimpio} creada`,
            tarifa: nuevaTarifa
        });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};

// actualizar los precios de un tipo de vehiculo
exports.actualizarTarifa = async (req, res) => {
    try {
        const { tipoVehiculo, valorHora, valorDia, valorMes, descripcion } = req.body;

        if (!tipoVehiculo || valorHora === undefined) {
            return res.status(400).json({
                ok: false,
                mensaje: "Falta el tipo de vehiculo o el valor por hora"
            });
        }

        const tipoLimpio = tipoVehiculo.toLowerCase().trim();
        const cambios = { valorHora: Number(valorHora) };
        if (valorDia !== undefined && valorDia !== "") cambios.valorDia = Number(valorDia);
        if (valorMes !== undefined && valorMes !== "") cambios.valorMes = Number(valorMes);
        if (descripcion !== undefined) cambios.descripcion = descripcion.trim();

        if (mongoose.connection.readyState === 1) {
            try {
                await Tarifa.findOneAndUpdate(
                    { tipoVehiculo: tipoLimpio },
                    cambios,
                    { upsert: true, new: true }
                );
            } catch (e) {}
        }

        const item = tarifasMemoria.find(t => t.tipoVehiculo === tipoLimpio);
        if (item) {
            Object.assign(item, cambios);
        } else {
            tarifasMemoria.push({
                tipoVehiculo: tipoLimpio,
                valorHora: cambios.valorHora,
                valorDia: cambios.valorDia || 0,
                valorMes: cambios.valorMes || 0,
                descripcion: cambios.descripcion || ""
            });
        }

        return res.json({
            ok: true,
            mensaje: `Tarifa de ${tipoLimpio} actualizada`,
            tarifaActualizada: { tipoVehiculo: tipoLimpio, ...cambios }
        });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};
