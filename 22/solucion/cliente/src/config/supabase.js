// =====================================================================
//  src/config/supabase.js — el cliente de Supabase
// =====================================================================
//  Es LA MISMA LINEA que ya existe en el proyecto de Storage de la
//  clase 13 (storage/12/src/config/supabase.js). Dos datos y listo.
//
//  Para quedarte sin internet en clase: comenta el import de arriba y
//  descomenta el de abajo. Nada mas cambia.
// =====================================================================

import { createClient } from "@supabase/supabase-js";
// import { createClient } from "./supabase-sin-internet.js";

import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// =====================================================================
//  ⭐ ESTO TAMPOCO SE CONECTA A NADA TODAVIA
//
//  Igual que initializeApp en la clase 21: createClient arma un objeto
//  y nada mas. La conexion recien se abre cuando alguien llama a
//  .subscribe(), y el primer error aparece ahi, no aca.
// =====================================================================
