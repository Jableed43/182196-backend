import { useState } from "react";
import { armarFormData, fetchConToken } from "../utils/api";

// PATCH /api/productos/:id
//
// Casi igual al de crear. Las dos diferencias que importan:
//   · el metodo es PATCH y la ruta lleva el id
//   · manda SOLO los campos que vinieron con algo (lo hace armarFormData)
function useActualizarProducto() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const actualizarProducto = async (id, datos) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetchConToken(`/productos/${id}`, {
        method: "PATCH",
        body: armarFormData(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        const detalles = resultado.detalles?.map((d) => d.mensaje).join(" · ");
        setError(detalles || resultado.error || "No se pudo guardar el producto");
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

  return { actualizarProducto, loading, error };
}

export default useActualizarProducto;

// =====================================================================
//  ⭐ POR QUE PATCH Y NO PUT
//
//  PUT reemplaza el documento entero: lo que no mandes, se pierde.
//  PATCH cambia solo los campos que mandaste.
//
//  Para un formulario de edicion eso no es un detalle. Si editas el
//  precio y el campo "imagen" va vacio, con PATCH la imagen queda como
//  estaba. Con PUT la borrarias sin querer.
//
//  Y mira el validator del back: en validarCrearProducto el nombre es
//  .notEmpty(), y en validarActualizarProducto es .optional(). Ese
//  .optional() es exactamente esta misma idea, escrita del otro lado.
// =====================================================================
