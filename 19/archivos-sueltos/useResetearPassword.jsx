import { useState } from "react";
import { URL_API } from "../utils/api";

// POST /api/auth/reset-password
//
// Manda el token del link y la contraseña nueva. Tampoco lleva sesion:
// el token DEL LINK es lo que hace de llave.
function useResetearPassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const resetearPassword = async (token, password) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        const detalles = resultado.detalles?.map((d) => d.mensaje).join(" · ");
        setError(detalles || resultado.error || "No se pudo cambiar la contraseña");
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

  return { resetearPassword, loading, error };
}

export default useResetearPassword;
