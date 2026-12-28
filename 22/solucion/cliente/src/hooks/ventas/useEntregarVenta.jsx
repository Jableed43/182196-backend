import { useState } from "react";
import { URL_API } from "../../config/config";

// PATCH /api/ventas/:id/entregar
//
// Es el molde de useActualizarVenta sin cuerpo: la operacion es UNA sola
// cosa, "marcala como entregada", asi que no hay campos que mandar. Por
// eso la ruta termina en /entregar y no hay body ni Content-Type.
function useEntregarVenta() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const entregarVenta = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const respuesta = await fetch(`${URL_API}/ventas/${id}/entregar`, {
        method: "PATCH",
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(resultado.error || "No se pudo marcar la venta");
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

  return { entregarVenta, loading, error };
}

export default useEntregarVenta;
