import { useState } from "react";
import { URL_API } from "../../config/config";

// PATCH /api/categorias/:id
//
// Es el mismo hook que useCrearCategoria con DOS cambios: el method y
// que la URL lleva el id. Nada mas.
function useActualizarCategoria() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const actualizarCategoria = async (id, datos) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/categorias/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo actualizar la categoria");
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

  return { actualizarCategoria, loading, error };
}

export default useActualizarCategoria;
