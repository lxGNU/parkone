// funciones para calcular tiempo y valor a cobrar en el parqueadero

// precios base por hora en pesos
const TARIFAS_BASE = {
    carro: 3500,
    moto: 1800,
    camioneta: 4500,
    bicicleta: 800
};

// saca cuantos minutos pasaron entre la entrada y la salida
function calcularMinutos(fechaIngreso, fechaSalida = new Date()) {
    const inicio = new Date(fechaIngreso).getTime();
    const fin = new Date(fechaSalida).getTime();

    if (isNaN(inicio) || isNaN(fin)) {
        throw new Error("Fechas invalidas para el calculo");
    }

    const diferenciaMs = Math.max(0, fin - inicio);
    return Math.ceil(diferenciaMs / (1000 * 60));
}

// pasa los minutos a texto, por ejemplo 1 h 30 min
function formatearTiempo(minutos) {
    if (minutos < 60) {
        return `${minutos} min`;
    }
    const horas = Math.floor(minutos / 60);
    const minRestantes = minutos % 60;
    return `${horas} h ${minRestantes} min`;
}

// calcula cuanto hay que cobrar segun el tipo de vehiculo y los minutos
function calcularCobro(tipo, minutos, tarifas = TARIFAS_BASE) {
    const tipoNormalizado = (tipo || "").toLowerCase().trim();
    const tarifaHora = tarifas[tipoNormalizado];

    if (!tarifaHora) {
        throw new Error(`Tipo de vehiculo no valido: ${tipo}`);
    }

    if (minutos <= 0) {
        return {
            tipo: tipoNormalizado,
            minutos: 0,
            horasCobradas: 0,
            tarifaHora,
            valorTotal: 0
        };
    }

    // si estuvo 10 minutos o menos no se cobra (cortesia)
    if (minutos <= 10) {
        return {
            tipo: tipoNormalizado,
            minutos,
            horasCobradas: 0,
            tarifaHora,
            valorTotal: 0,
            cortesia: true
        };
    }

    // se cobra por hora o fraccion
    const horasCobradas = Math.ceil(minutos / 60);
    const valorTotal = horasCobradas * tarifaHora;

    return {
        tipo: tipoNormalizado,
        minutos,
        horasCobradas,
        tarifaHora,
        valorTotal,
        cortesia: false
    };
}

module.exports = {
    TARIFAS_BASE,
    calcularMinutos,
    formatearTiempo,
    calcularCobro
};
