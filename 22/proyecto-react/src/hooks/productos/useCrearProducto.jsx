import { useState } from "react";
import { URL_API } from "../../config/config";

// POST /api/productos
function useCrearProducto() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const crearProducto = async (datos) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/productos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo crear el producto");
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

  return { crearProducto, loading, error };
}

export default useCrearProducto;
