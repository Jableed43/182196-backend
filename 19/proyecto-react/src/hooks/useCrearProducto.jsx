import { useState } from "react";
import { armarFormData, fetchConToken } from "../utils/api";

// POST /api/productos
//
// ⭐ Este NO manda JSON: manda FormData, porque lleva un archivo.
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
        // El validator de express-validator manda `detalles`: un array de
        // { campo, mensaje }. Mostramos los mensajes, no los objetos.
        const detalles = resultado.detalles?.map((d) => d.mensaje).join(" · ");
        setError(detalles || resultado.error || "No se pudo crear el producto");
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

// =====================================================================
//  ⭐ ACA SE COBRA LA LINEA DE LA CLASE 17
//
//  En src/utils/api.js escribimos esto y quedo sin usar:
//
//      if (opciones.body && !(opciones.body instanceof FormData)) {
//        headers["Content-Type"] = "application/json";
//      }
//
//  Hoy entra por el otro camino. Si le pusieramos Content-Type a mano,
//  el navegador NO agregaria el boundary — la marca que separa un campo
//  de otro adentro del cuerpo — y multer no podria partir el paquete.
//  Resultado: 400, y req.body llegando vacio al validator.
//
//  🗣️ Es el 400 de la clase 13, visto desde el otro lado. Alla lo
//     sufrimos en Postman; aca el navegador nos salva solo... si lo
//     dejamos trabajar.
//
//  ⚠️ El archivo va con el MISMO nombre que espera el back:
//
//        subida.single("imagen")       ->  cuerpo.append("imagen", ...)
//
//     Si el nombre no coincide, multer no ve ningun archivo, req.file
//     queda undefined y el producto se guarda sin imagen, sin error.
// =====================================================================
