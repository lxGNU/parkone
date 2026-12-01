// conexion a mongodb con mongoose
const mongoose = require('mongoose');

mongoose.set('strictQuery', true);
mongoose.set('bufferCommands', false);

let isConnected = false;

const conectarDB = async () => {
    if (isConnected) return;

    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/parkone_db';

    try {
        const conn = await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 2000
        });
        isConnected = true;
        console.log(`MongoDB conectado en: ${conn.connection.host}/${conn.connection.name}`);
    } catch (error) {
        console.warn(`No se pudo conectar a MongoDB (${error.message}), usando datos en memoria`);
    }
};

module.exports = { conectarDB, mongoose };
