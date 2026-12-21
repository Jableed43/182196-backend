import { useEffect, useState } from "react";
import { URL_API } from "../utils/api";

// GET /api/productos es publico: no hace falta token.
// Es el mismo hook de siempre, cambiando la URL.
function useFetchProductos() {
  // Los datos que la API me haya enviado
  const [productos, setProductos] = useState([]);
  // Loading para avisarle al usuario que su peticion esta cargando
  const [loading, setLoading] = useState(true);
  // Error, para mandarlo a la pantalla
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetch(`${URL_API}/productos`);

        if (!respuesta.ok) {
          throw new Error(
            `Error en la llamada: ${respuesta.status} ${respuesta.statusText}`,
          );
        }

        setProductos(await respuesta.json());
      } catch (error) {
        setError(error.message || "Ocurrio un error en la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  return { productos, loading, error, setProductos };
}

export default useFetchProductos;
