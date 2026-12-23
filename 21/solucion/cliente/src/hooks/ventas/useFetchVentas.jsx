import { useEffect, useState } from "react";
import { URL_API } from "../../config/config";

// GET /api/ventas
function useFetchVentas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetch(`${URL_API}/ventas`);

        if (!respuesta.ok) {
          throw new Error(`Error en la llamada: ${respuesta.status}`);
        }

        setVentas(await respuesta.json());
      } catch (error) {
        setError(error.message || "No se pudo conectar con la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  // Devolvemos setVentas ademas de ventas: los hooks de
  // escritura no tocan la lista. Quien la actualiza es la pagina.
  return { ventas, setVentas, loading, error };
}

export default useFetchVentas;
