import { useState } from "react";
import { URL_API } from "../../config/config";

// DELETE /api/productos/:id
//
// El mas corto: no manda cuerpo. Sin body, sin JSON.stringify y sin el
// header Content-Type — no hay nada que describir.
function useEliminarProducto() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const eliminarProducto = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/productos/${id}`, {
        method: "DELETE",
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo eliminar el producto");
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

  return { eliminarProducto, loading, error };
}

export default useEliminarProducto;
