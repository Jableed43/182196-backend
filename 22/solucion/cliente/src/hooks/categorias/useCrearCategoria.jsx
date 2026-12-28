import { useState } from "react";
import { URL_API } from "../../config/config";

// POST /api/categorias
function useCrearCategoria() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const crearCategoria = async (datos) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/categorias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo crear la categoria");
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

  return { crearCategoria, loading, error };
}

export default useCrearCategoria;
