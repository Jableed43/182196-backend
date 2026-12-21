import { useState } from "react";
import { URL_API } from "../utils/api";

// POST /api/auth/olvide-password
//
// Sin token: el que olvido la contraseña no esta logueado. Por eso usa
// fetch pelado y no fetchConToken.
function usePedirReset() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const pedirReset = async (email) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/auth/olvide-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        const detalles = resultado.detalles?.map((d) => d.mensaje).join(" · ");
        setError(detalles || resultado.error || "No se pudo pedir el cambio");
        return null;
      }

      return resultado;
    } catch (error) {
      setError(error.message || "No se pudo conectar con la API");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { pedirReset, loading, error };
}

export default usePedirReset;
