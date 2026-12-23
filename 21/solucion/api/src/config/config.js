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

// ---------------------------------------------------------------------
//  Clase 21 — Firebase. Los seis nombres salen tal cual de la consola.
// ---------------------------------------------------------------------
//  Van todas sin valor por defecto a proposito: si falta una, queremos
//  que Firestore falle y se note, no que apunte a cualquier lado.

export const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY;
export const FIREBASE_AUTH_DOMAIN = process.env.FIREBASE_AUTH_DOMAIN;
export const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
export const FIREBASE_STORAGE_BUCKET = process.env.FIREBASE_STORAGE_BUCKET;
export const FIREBASE_MESSAGING_SENDER_ID = process.env.FIREBASE_MESSAGING_SENDER_ID;
export const FIREBASE_APP_ID = process.env.FIREBASE_APP_ID;
