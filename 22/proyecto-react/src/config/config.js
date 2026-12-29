// =====================================================================
//  src/config/config.js — todas las variables de entorno, en un lugar
// =====================================================================
//  Mismo nombre y misma idea que el config/config.js del backend. De los
//  dos lados pasa lo mismo: un solo archivo lee el entorno y el resto
//  del proyecto le pide las cosas a el.
//
//  ⚠️ En Vite las variables se leen con import.meta.env (no process.env)
//     y tienen que empezar con VITE_. Cualquier otro nombre queda
//     undefined en el navegador.
// =====================================================================

export const URL_API = import.meta.env.VITE_API_URL || "http://localhost:3099/api";
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY;