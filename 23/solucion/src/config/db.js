// =====================================================================
//  src/config/db.js — la conexión
//
//  Es el mismo archivo de la clase pasada. Lo único que cambió es que
//  ahora vive en config/: es configuración, no lógica.
// =====================================================================

import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";

//  OJO con el nombre de la base: "tienda_api", no "tienda".
//  La base "tienda" ya tiene la coleccion productos del ejercicio de
//  la clase 8, y no la queremos pisar.

export const conectarDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log(`✅ MongoDB conectado · base "${mongoose.connection.name}"`);

    } catch (error) {
        console.error("❌ No se pudo conectar:", error.message);
        process.exit(1);
    }
};
