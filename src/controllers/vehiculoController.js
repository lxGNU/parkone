// controlador para entradas, salidas, cobros y cupos del parqueadero
const mongoose = require('mongoose');
const Vehiculo = require('../models/Vehiculo');
const { calcularMinutos, calcularCobro } = require('../utils/calculadoraTarifas');
const { obtenerMapaTarifas } = require('./tarifaController');

const CAPACIDAD_MAXIMA = 50;

function isDbActive() {
    return mongoose.connection.readyState === 1;
}

// datos iniciales en memoria
let vehiculosEnMemoria = [
    {
        id: "v-01",
        placa: "XYZ-789",
        tipo: "carro",
        propietario: "Carlos Gomez",
        telefono: "3124567890",
        observaciones: "Entro con rayon lateral",
        fechaIngreso: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
        fechaSalida: null,
        minutosPermanencia: 0,
        valorPagado: 0,
        estado: "Dentro",
        numeroTicket: "TK-100201"
    },
    {
        id: "v-02",
        placa: "MOT-45D",
        tipo: "moto",
        propietario: "Luisa Morales",
        telefono: "3159876543",
        observaciones: "Casco incluido",
        fechaIngreso: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
        fechaSalida: null,
        minutosPermanencia: 0,
        valorPagado: 0,
        estado: "Dentro",
        numeroTicket: "TK-100202"
    }
];

// registrar la entrada de un vehiculo
exports.registrarIngreso = async (req, res) => {
    try {
        const { placa, tipo, propietario, telefono, observaciones } = req.body;

        if (!placa) {
            return res.status(400).json({
                ok: false,
                mensaje: "La placa del vehiculo es obligatoria"
            });
        }

        const placaLimpia = placa.toUpperCase().trim();
        const tipoLimpio = (tipo || "carro").toLowerCase();

        // revisar si esa placa ya esta dentro para no repetirla
        let existeActivo = false;
        if (isDbActive()) {
            try {
                const vBD = await Vehiculo.findOne({ placa: placaLimpia, estado: "Dentro" });
                if (vBD) existeActivo = true;
            } catch (e) {}
        }

        if (!existeActivo) {
            existeActivo = vehiculosEnMemoria.some(v => v.placa === placaLimpia && v.estado === "Dentro");
        }

        if (existeActivo) {
            return res.status(400).json({
                ok: false,
                mensaje: `El vehiculo con placa ${placaLimpia} ya se encuentra registrado dentro del parqueadero`
            });
        }

        const fechaIngreso = new Date();
        const numeroTicket = "TK-" + Math.floor(100000 + Math.random() * 900000);

        const nuevoVehiculo = {
            id: "v-" + Date.now(),
            placa: placaLimpia,
            tipo: tipoLimpio,
            propietario: propietario || "Particular",
            telefono: telefono || "N/A",
            observaciones: observaciones || "Sin novedades",
            fechaIngreso,
            fechaSalida: null,
            minutosPermanencia: 0,
            valorPagado: 0,
            estado: "Dentro",
            numeroTicket
        };

        if (isDbActive()) {
            try {
                const vehiculoDoc = new Vehiculo(nuevoVehiculo);
                await vehiculoDoc.save();
            } catch (e) {
                vehiculosEnMemoria.unshift(nuevoVehiculo);
            }
        } else {
            vehiculosEnMemoria.unshift(nuevoVehiculo);
        }

        return res.status(201).json({
            ok: true,
            mensaje: `Ingreso registrado exitosamente. Ticket: ${numeroTicket}`,
            vehiculo: nuevoVehiculo
        });
    } catch (err) {
        return res.status(500).json({
            ok: false,
            mensaje: "Error al registrar ingreso",
            error: err.message
        });
    }
};

// mostrar lista de vehiculos (se puede filtrar por estado)
exports.listarVehiculos = async (req, res) => {
    try {
        const { estado } = req.query;

        if (isDbActive()) {
            try {
                const query = estado ? { estado } : {};
                const lista = await Vehiculo.find(query).sort({ fechaIngreso: -1 });
                if (lista && lista.length > 0) {
                    return res.json({ ok: true, total: lista.length, vehiculos: lista });
                }
            } catch (e) {}
        }

        let filtrados = vehiculosEnMemoria;
        if (estado) {
            filtrados = filtrados.filter(v => v.estado.toLowerCase() === estado.toLowerCase());
        }

        return res.json({
            ok: true,
            total: filtrados.length,
            vehiculos: filtrados
        });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};

// cobrar y registrar la salida del vehiculo
exports.liquidarSalida = async (req, res) => {
    try {
        const { id, placa } = req.body;

        if (!id && !placa) {
            return res.status(400).json({
                ok: false,
                mensaje: "Debe enviar el ID o la placa del vehiculo"
            });
        }

        let registro = null;

        if (isDbActive()) {
            try {
                if (id) {
                    registro = await Vehiculo.findById(id);
                } else if (placa) {
                    registro = await Vehiculo.findOne({ placa: placa.toUpperCase(), estado: "Dentro" });
                }
            } catch (e) {}
        }

        if (!registro) {
            registro = vehiculosEnMemoria.find(v => (v.id === id || v.placa === (placa || "").toUpperCase()) && v.estado === "Dentro");
        }

        if (!registro) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se encontro ese vehiculo dentro del parqueadero"
            });
        }

        const fechaSalida = new Date();
        const minutos = calcularMinutos(registro.fechaIngreso, fechaSalida);
        const tarifasActuales = await obtenerMapaTarifas();
        const resultadoCobro = calcularCobro(registro.tipo, minutos, tarifasActuales);

        registro.fechaSalida = fechaSalida;
        registro.minutosPermanencia = minutos;
        registro.valorPagado = resultadoCobro.valorTotal;
        registro.estado = "Liquidado";

        if (isDbActive() && registro.save) {
            try {
                await registro.save();
            } catch (e) {}
        }

        return res.json({
            ok: true,
            mensaje: `Salida liquidada. Total a cobrar: $${resultadoCobro.valorTotal.toLocaleString('es-CO')}`,
            liquidacion: {
                ticket: registro.numeroTicket,
                placa: registro.placa,
                tipo: registro.tipo,
                fechaIngreso: registro.fechaIngreso,
                fechaSalida,
                minutos,
                horasCobradas: resultadoCobro.horasCobradas,
                tarifaHora: resultadoCobro.tarifaHora,
                valorTotal: resultadoCobro.valorTotal,
                cortesia: resultadoCobro.cortesia
            }
        });
    } catch (err) {
        return res.status(500).json({
            ok: false,
            mensaje: "Error al liquidar salida",
            error: err.message
        });
    }
};

// sacar los cupos ocupados, libres y el total de plata recaudada
exports.obtenerEstadisticas = async (req, res) => {
    try {
        let ocupados = 0;
        let recaudado = 0;

        if (isDbActive()) {
            try {
                ocupados = await Vehiculo.countDocuments({ estado: "Dentro" });
                const liquidados = await Vehiculo.find({ estado: "Liquidado" });
                recaudado = liquidados.reduce((acc, curr) => acc + (curr.valorPagado || 0), 0);
            } catch (e) {}
        }

        if (ocupados === 0 && recaudado === 0) {
            ocupados = vehiculosEnMemoria.filter(v => v.estado === "Dentro").length;
            recaudado = vehiculosEnMemoria
                .filter(v => v.estado === "Liquidado")
                .reduce((acc, curr) => acc + (curr.valorPagado || 0), 0);
        }

        const libres = Math.max(0, CAPACIDAD_MAXIMA - ocupados);

        return res.json({
            ok: true,
            estadisticas: {
                capacidadTotal: CAPACIDAD_MAXIMA,
                cuposOcupados: ocupados,
                cuposLibres: libres,
                totalRecaudado: recaudado
            }
        });
    } catch (err) {
        return res.status(500).json({ ok: false, mensaje: err.message });
    }
};
