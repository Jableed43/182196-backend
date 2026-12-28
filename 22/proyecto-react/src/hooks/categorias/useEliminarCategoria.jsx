import { useState } from "react";
import { URL_API } from "../../config/config";

// DELETE /api/categorias/:id
//
// El mas corto: no manda cuerpo. Sin body, sin JSON.stringify y sin el
// header Content-Type — no hay nada que describir.
function useEliminarCategoria() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const eliminarCategoria = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/categorias/${id}`, {
        method: "DELETE",
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo eliminar la categoria");
        return false;
      }

      return true;
    } catch (error) {
      setError(error.message || "No se pudo conectar con la API");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { eliminarCategoria, loading, error };
}

export default useEliminarCategoria;
