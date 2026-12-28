import { useEffect, useState } from "react";
import { URL_API } from "../../config/config";

// GET /api/categorias
function useFetchCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetch(`${URL_API}/categorias`);

        if (!respuesta.ok) {
          throw new Error(`Error en la llamada: ${respuesta.status}`);
        }

        setCategorias(await respuesta.json());
      } catch (error) {
        setError(error.message || "No se pudo conectar con la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  // Devolvemos setCategorias ademas de categorias: los hooks de
  // escritura no tocan la lista. Quien la actualiza es la pagina.
  return { categorias, setCategorias, loading, error };
}

export default useFetchCategorias;
