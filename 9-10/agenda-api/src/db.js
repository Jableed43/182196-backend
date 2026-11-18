// =====================================================================
//  src/db.js — la conexión, en su propio archivo
//
//  Un solo lugar en todo el proyecto que sabe dónde está la base.
//  Si mañana cambia la dirección, se toca acá y nada más.
// =====================================================================

import mongoose from "mongoose";

// process.env.MONGO_URI es una variable de entorno: un valor que viene
// de afuera del código. Si nadie la define, usamos la de desarrollo.
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/agenda";

export const conectarDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log(`✅ MongoDB conectado · base "${mongoose.connection.name}"`);

    } catch (error) {
        console.error("❌ No se pudo conectar a MongoDB:", error.message);
        process.exit(1);
    }
};

// 🗣️ La conexión se abre UNA sola vez, al arrancar la app, y queda
//    abierta. No se abre y cierra por cada pedido: eso sería carísimo.
//
//    Es la misma idea que el "pool" de MySQL.
