// archivo principal que arranca el servidor
require('dotenv').config();
const app = require('./app');
const { conectarDB } = require('./config/db');

const PORT = process.env.PORT || 3005;

async function iniciarServidor() {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor ParkOne corriendo en http://localhost:${PORT}`);
    });
}

iniciarServidor();
