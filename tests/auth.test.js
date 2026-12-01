// pruebas unitarias de login y registro
const authController = require('../src/controllers/authController');

describe('Modulo de Autenticacion - Pruebas Unitarias del Controlador', () => {

    test('1. Login debe fallar si no se envian campos obligatorios', async () => {
        const req = { body: {} };
        const res = {
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };

        await authController.login(req, res);
        expect(res.statusCode).toBe(400);
        expect(res.body.ok).toBe(false);
        expect(res.body.mensaje).toBe('Error en la autenticación');
    });

    test('2. Login debe responder 401 si la contrasena es incorrecta', async () => {
        const req = { body: { nomuser: 'brandon', password: 'clave_erronea_123' } };
        const res = {
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };

        await authController.login(req, res);
        expect(res.statusCode).toBe(401);
        expect(res.body.ok).toBe(false);
        expect(res.body.mensaje).toBe('Error en la autenticación');
    });

    test('3. Login debe responder 200 y entregar token con credenciales correctas', async () => {
        const req = { body: { nomuser: 'brandon', password: '123456' } };
        const res = {
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };

        await authController.login(req, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.ok).toBe(true);
        expect(res.body.mensaje).toBe('Autenticación satisfactoria');
        expect(res.body).toHaveProperty('token');
        expect(res.body.usuario.nomuser).toBe('brandon');
    });

    test('4. Registro debe permitir registrar un nuevo usuario satisfactoriamente', async () => {
        const randomUser = `aprendiz_${Date.now()}`;
        const req = {
            body: {
                documento: '1061700999',
                nombreCompleto: 'Aprendiz Prueba',
                nomuser: randomUser,
                password: 'password123',
                rol: 'Operador'
            }
        };
        const res = {
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };

        await authController.registro(req, res);
        expect(res.statusCode).toBe(201);
        expect(res.body.ok).toBe(true);
        expect(res.body.usuario.nomuser).toBe(randomUser);
    });

    test('5. Registro debe rechazar nombres de usuario duplicados', async () => {
        const req = {
            body: {
                nomuser: 'brandon',
                password: '123'
            }
        };
        const res = {
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };

        await authController.registro(req, res);
        expect(res.statusCode).toBe(400);
        expect(res.body.ok).toBe(false);
        expect(res.body.mensaje).toContain('ya se encuentra registrado');
    });
});
