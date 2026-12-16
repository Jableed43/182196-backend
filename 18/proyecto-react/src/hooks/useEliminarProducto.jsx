import { useState } from "react";
import { fetchConToken } from "../utils/api";

// DELETE /api/productos/:id
//
// El gemelo del de categorias. Tampoco lee el cuerpo del 204.
function useEliminarProducto() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const eliminarProducto = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetchConToken(`/productos/${id}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json();
        setError(datos.error || "No se pudo borrar el producto");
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

// =====================================================================
//  🗣️ CUATRO HOOKS QUE SE PARECEN MUCHO — Y ESTA BIEN
//
//  useCrearCategoria, useEliminarCategoria, useCrearProducto,
//  useActualizarProducto, useEliminarProducto: todos tienen el mismo
//  loading, el mismo error, el mismo try/catch/finally.
//
//  La tentacion es hacer UNO que reciba la ruta y el metodo. No lo
//  hagas: ahi el fetch desaparece adentro de una funcion generica y
//  cuando algo falla abris el archivo y ves una variable, no una URL.
//
//  El nombre del hook te dice adonde ir. Eso vale mas que las diez
//  lineas que te ahorras.
// =====================================================================
