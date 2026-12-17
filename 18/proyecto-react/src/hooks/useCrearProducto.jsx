import { useState } from "react";
import { armarFormData, fetchConToken } from "../utils/api";

function useCrearProducto() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const crearProducto = async (datos) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetchConToken("/productos", {
        method: "POST",
        body: armarFormData(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        const detalles = resultado.detalles?.map((d) => d.mensaje).join(" · ");
        throw new Error(
          detalles || resultado.error || "No se pudo crear el producto",
        );
      }

      // el documento que creo el back, con su _id: la pantalla lo necesita
      // para agregar la fila sin volver a pedir toda la lista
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