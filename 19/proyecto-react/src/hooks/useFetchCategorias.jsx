// =====================================================================
//  ESTE HOOK VIENE ESCRITO. No hay nada nuevo en el.
//
//  Es el mismo hook de lectura de la clase 17 (useFetchProductos) con
//  otra URL. Lo necesitamos porque el <select> del formulario de producto
//  saca sus opciones de la base, no de una lista escrita a mano.
//
//  Leelo una vez y segui. Lo que se escribe hoy es lo que SI es nuevo.
// =====================================================================

import { useEffect, useState } from "react";
import { URL_API } from "../utils/api";

// GET /api/categorias es publico, igual que el de productos: fetch pelado.
//
// Este hook existe por una razon muy concreta: el formulario de producto
// necesita un <select> con las categorias, y las opciones de ese select no
// se escriben a mano. Salen de la base.
function useFetchCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetch(`${URL_API}/categorias`);

        if (!respuesta.ok) {
          throw new Error(
            `Error en la llamada: ${respuesta.status} ${respuesta.statusText}`,
          );
        }

        setCategorias(await respuesta.json());
      } catch (error) {
        setError(error.message || "Ocurrio un error en la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  // ⭐ setCategorias se devuelve a proposito. La pantalla lo usa despues de
  //    crear o borrar para actualizar la lista SIN volver a pedirla.
  return { categorias, loading, error, setCategorias };
}

export default useFetchCategorias;
