// pruebas unitarias del controlador de vehiculos
const vehiculoController = require('../src/controllers/vehiculoController');

describe('Modulo de Parqueadero - Pruebas Operativas del Controlador', () => {
    const placaPrueba = `ABC-${Math.floor(100 + Math.random() * 899)}`;

    function crearMockRes() {
        return {
            statusCode: 200,
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };
    }

    test('1. Registrar ingreso debe guardar vehiculo y emitir ticket', async () => {
        const req = {
            body: {
                placa: placaPrueba,
                tipo: 'carro',
                propietario: 'Pedro Perez',
                telefono: '3112223344',
                observaciones: 'Vehiculo sin novedad'
            }
        };
        const res = crearMockRes();

        await vehiculoController.registrarIngreso(req, res);
        expect(res.statusCode).toBe(201);
        expect(res.body.ok).toBe(true);
        expect(res.body.vehiculo.placa).toBe(placaPrueba);
        expect(res.body.vehiculo.estado).toBe('Dentro');
        expect(res.body.vehiculo).toHaveProperty('numeroTicket');
    });

    test('2. Registrar ingreso debe bloquear duplicados si el vehiculo ya esta adentro', async () => {
        const req = {
            body: {
                placa: placaPrueba,
                tipo: 'carro'
            }
        };
        const res = crearMockRes();

        await vehiculoController.registrarIngreso(req, res);
        expect(res.statusCode).toBe(400);
        expect(res.body.ok).toBe(false);
        expect(res.body.mensaje).toContain('ya se encuentra registrado dentro');
    });

    test('3. Debe consultar estadisticas del parqueadero (cupos y recaudo)', async () => {
        const req = {};
        const res = crearMockRes();

        await vehiculoController.obtenerEstadisticas(req, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.ok).toBe(true);
        expect(res.body.estadisticas).toHaveProperty('capacidadTotal', 50);
        expect(res.body.estadisticas).toHaveProperty('cuposOcupados');
        expect(res.body.estadisticas).toHaveProperty('cuposLibres');
    });

    test('4. Liquidar salida debe calcular cobro y cambiar estado a Liquidado', async () => {
        const req = {
            body: {
                placa: placaPrueba
            }
        };
        const res = crearMockRes();

        await vehiculoController.liquidarSalida(req, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.ok).toBe(true);
        expect(res.body.liquidacion).toHaveProperty('ticket');
        expect(res.body.liquidacion).toHaveProperty('valorTotal');
        expect(res.body.liquidacion.placa).toBe(placaPrueba);
    });
});
