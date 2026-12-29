import { createClient } from "@supabase/supabase-js"

import { SUPABASE_URL, SUPABASE_KEY } from "./config"

// todavia no se conecta, arma un objeto/ instancia de conexion
// lo que realmente conecta es la subscripcion (subscribe)
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)