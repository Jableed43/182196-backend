// =====================================================================
//  src/config/config.js — todas las variables de entorno, en un lugar
// =====================================================================
//  Ningun otro archivo del proyecto lee process.env. Si manana cambia
//  un nombre de variable, se cambia aca y nada mas.
// =====================================================================

import dotenv from "dotenv";

dotenv.config();

export const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/tienda_maqueta";
export const PORT = process.env.PORT || 3099;
