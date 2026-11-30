import dotenv from 'dotenv'

dotenv.config()

export const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/tienda_api";
export const PORT = process.env.PORT || 3000;


// =====================================================================
//  ⭐ CLASE 13 · Las variables del storage
// =====================================================================

// Dónde se guardan las imágenes: local | supabase | firebase
export const STORAGE = process.env.STORAGE || "local";

// Con local y firebase es la CARPETA. Con supabase es el BUCKET.
export const CARPETA_IMAGENES = process.env.CARPETA_IMAGENES || "uploads";

// La dirección pública de ESTA API. Solo la usa el storage local.
export const API_URL = process.env.API_URL || `http://localhost:${PORT}`;

// Supabase
export const SUPABASE_URL = process.env.SUPABASE_URL;
export const SUPABASE_KEY = process.env.SUPABASE_KEY;

// Firebase
export const FIREBASE = {
    apiKey:            process.env.FIREBASE_API_KEY,
    authDomain:        process.env.FIREBASE_AUTH_DOMAIN,
    projectId:         process.env.FIREBASE_PROJECT_ID,
    storageBucket:     process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId:             process.env.FIREBASE_APP_ID
};

// 💡 Todo pasa por acá: ningún archivo del proyecto lee process.env
//    directo. Si mañana cambia el nombre de una variable, se cambia en
//    UN lugar.
