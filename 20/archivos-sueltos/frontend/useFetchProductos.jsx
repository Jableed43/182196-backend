import { useEffect, useState } from "react";
import { URL_API } from "../../config/config";

// GET /api/productos
function useFetchProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetch(`${URL_API}/productos`);

        if (!respuesta.ok) {
          throw new Error(`Error en la llamada: ${respuesta.status}`);
        }

        setProductos(await respuesta.json());
      } catch (error) {
        setError(error.message || "No se pudo conectar con la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  // Devolvemos setProductos ademas de productos: los hooks de
  // escritura no tocan la lista. Quien la actualiza es la pagina.
  return { productos, setProductos, loading, error };
}

export default useFetchProductos;
