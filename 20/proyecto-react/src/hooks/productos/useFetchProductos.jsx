import { useEffect, useState } from "react";
import { URL_API } from "../../config/config";

function useFetchProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  useEffect(() => {
    cargar()
  }, []);

  return { productos, setProductos, loading, error }
}

export default useFetchProductos;