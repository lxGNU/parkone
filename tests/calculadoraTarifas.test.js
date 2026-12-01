// pruebas unitarias de la calculadora de tarifas
const {
    calcularMinutos,
    formatearTiempo,
    calcularCobro,
    TARIFAS_BASE
} = require('../src/utils/calculadoraTarifas');

describe('Modulo CalculadoraTarifas - Pruebas Unitarias', () => {

    test('1. Debe calcular correctamente los minutos transcurridos entre dos fechas', () => {
        const fecha1 = new Date('2026-11-29T10:00:00Z');
        const fecha2 = new Date('2026-11-29T11:30:00Z');
        const minutos = calcularMinutos(fecha1, fecha2);
        expect(minutos).toBe(90);
    });

    test('2. Debe formatear adecuadamente los minutos a horas y minutos legibles', () => {
        expect(formatearTiempo(45)).toBe('45 min');
        expect(formatearTiempo(90)).toBe('1 h 30 min');
        expect(formatearTiempo(120)).toBe('2 h 0 min');
    });

    test('3. Debe aplicar periodo de cortesia ($0) si el vehiculo permanece 10 minutos o menos', () => {
        const cobro = calcularCobro('carro', 8);
        expect(cobro.valorTotal).toBe(0);
        expect(cobro.cortesia).toBe(true);
    });

    test('4. Debe cobrar exactamente 1 hora para carro si permanece entre 11 y 60 minutos', () => {
        const cobro = calcularCobro('carro', 40);
        expect(cobro.horasCobradas).toBe(1);
        expect(cobro.valorTotal).toBe(TARIFAS_BASE.carro);
        expect(cobro.cortesia).toBe(false);
    });

    test('5. Debe cobrar fraccion de hora adicional si excede 60 minutos (ej: 65 min = 2 horas)', () => {
        const cobro = calcularCobro('carro', 65);
        expect(cobro.horasCobradas).toBe(2);
        expect(cobro.valorTotal).toBe(TARIFAS_BASE.carro * 2);
    });

    test('6. Debe liquidar correctamente para otros tipos de vehiculo (moto, camioneta, bicicleta)', () => {
        const cobroMoto = calcularCobro('moto', 60);
        expect(cobroMoto.valorTotal).toBe(1800);

        const cobroCamioneta = calcularCobro('camioneta', 60);
        expect(cobroCamioneta.valorTotal).toBe(4500);

        const cobroBici = calcularCobro('bicicleta', 60);
        expect(cobroBici.valorTotal).toBe(800);
    });

    test('7. Debe lanzar error si se ingresa un tipo de vehiculo no valido', () => {
        expect(() => {
            calcularCobro('avion', 60);
        }).toThrow('Tipo de vehiculo no valido: avion');
    });
});
