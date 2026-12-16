import { useState } from "react";
import { fetchConToken } from "../utils/api";

// POST /api/categorias
//
// Un hook por operacion: este crea categorias y no hace nada mas. El fetch
// esta a la vista, con su metodo y su ruta.
function useCrearCategoria() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ⭐ Devuelve la categoria creada, o null si fallo.
  //    La pantalla necesita el documento: viene con el _id que le toco.
  const crearCategoria = async (nombre) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetchConToken("/categorias", {
        method: "POST",
        body: JSON.stringify({ nombre }),
      });

      const datos = await respuesta.json();

      // ⚠️ Igual que siempre: fetch NO tira error con un 400 ni con un 409.
      if (!respuesta.ok) {
        setError(datos.error || "No se pudo crear la categoria");
        return null;
      }

      return datos;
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
