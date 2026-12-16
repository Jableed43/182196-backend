import { useState } from "react";
import { fetchConToken } from "../utils/api";

// DELETE /api/categorias/:id
function useEliminarCategoria() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Devuelve true o false: no hay documento que devolver.
  const eliminarCategoria = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetchConToken(`/categorias/${id}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        // ⭐ El error SI tiene body: el 404 del controller manda { error }.
        const datos = await respuesta.json();
        setError(datos.error || "No se pudo borrar la categoria");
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

// =====================================================================
//  ⚠️ EL ERROR DEL DIA: UN 204 NO TIENE BODY
//
//  Mira lo que NO hay en el camino feliz de este hook:
//
//      await respuesta.json()      ❌ NO VA
//
//  El controller del back termina asi:
//
//      res.status(204).end();      // .end(), no .json()
//
//  204 significa "salio bien y no hay nada que devolver". La respuesta
//  viene VACIA. Y json() sobre un cuerpo vacio no devuelve null: TIRA
//
//      SyntaxError: Unexpected end of JSON input
//
//  Lo peor es como se ve en clase: el documento SE BORRO (miralo en la
//  base), el back contesto bien, y la pantalla muestra un error. Parece
//  que fallo el borrado y no fallo nada: fallo leer la respuesta.
//
//  ✅ LA REGLA: json() solo cuando sabes que hay un cuerpo.
//     En este hook se llama una sola vez, adentro del if del error —
//     porque el 404 si manda { error: "..." }.
//
//  💡 Si alguna vez tenes que decidirlo en caliente:
//        if (respuesta.status !== 204) datos = await respuesta.json();
// =====================================================================
