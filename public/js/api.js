// archivo para conectar el frontend con la api del backend
const API_BASE = window.location.origin.includes('http')
    ? window.location.origin
    : 'http://localhost:3005';

const Api = {
    // guardar y leer datos de la sesion en localstorage
    getToken() {
        return localStorage.getItem('parkone_token') || '';
    },
    setToken(token) {
        localStorage.setItem('parkone_token', token);
    },
    getUsuario() {
        const u = localStorage.getItem('parkone_user');
        return u ? JSON.parse(u) : null;
    },
    setUsuario(user) {
        localStorage.setItem('parkone_user', JSON.stringify(user));
    },
    cerrarSesion() {
        localStorage.removeItem('parkone_token');
        localStorage.removeItem('parkone_user');
        window.location.href = 'login.html';
    },

    // funcion general para hacer peticiones con fetch
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...(this.getToken() ? { 'Authorization': `Bearer ${this.getToken()}` } : {}),
            ...(options.headers || {})
        };

        try {
            const resp = await fetch(url, { ...options, headers });
            const data = await resp.json();
            return { ok: resp.ok, status: resp.status, data };
        } catch (err) {
            console.warn(`Error al conectar con ${endpoint}:`, err.message);
            return { ok: false, status: 0, error: err.message };
        }
    },

    // usuarios y login
    async login(nomuser, password) {
        return this.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ nomuser, password })
        });
    },

    async registro(datos) {
        return this.request('/api/auth/registro', {
            method: 'POST',
            body: JSON.stringify(datos)
        });
    },

    async listarUsuarios() {
        return this.request('/api/auth/usuarios');
    },

    async eliminarUsuario(id) {
        return this.request(`/api/auth/usuarios/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
    },

    // parqueadero
    async obtenerEstadisticas() {
        return this.request('/api/vehiculos/estadisticas');
    },

    async registrarIngreso(datos) {
        return this.request('/api/vehiculos/ingreso', {
            method: 'POST',
            body: JSON.stringify(datos)
        });
    },

    async listarVehiculos(estado = '') {
        const query = estado ? `?estado=${estado}` : '';
        return this.request(`/api/vehiculos${query}`);
    },

    async liquidarSalida(placaOId) {
        return this.request('/api/vehiculos/liquidar', {
            method: 'POST',
            body: JSON.stringify(typeof placaOId === 'string' ? { placa: placaOId } : { id: placaOId })
        });
    },

    // tarifas
    async listarTarifas() {
        return this.request('/api/tarifas');
    },

    async crearTarifa(datos) {
        return this.request('/api/tarifas', {
            method: 'POST',
            body: JSON.stringify(datos)
        });
    },

    async actualizarTarifa(datos) {
        return this.request('/api/tarifas', {
            method: 'PUT',
            body: JSON.stringify(datos)
        });
    }
};

// revisa si hay sesion iniciada, si no manda al login
function verificarAutenticacion() {
    const user = Api.getUsuario();
    const esPaginaLogin = window.location.pathname.endsWith('login.html');

    if (!user && !esPaginaLogin) {
        window.location.href = 'login.html';
    } else if (user && esPaginaLogin) {
        window.location.href = 'index.html';
    }

    const badgeUsuario = document.getElementById('lblUsuarioActual');
    if (badgeUsuario && user) {
        badgeUsuario.textContent = `${user.nombreCompleto || user.nomuser} (${user.rol || 'Operador'})`;
    }
}
