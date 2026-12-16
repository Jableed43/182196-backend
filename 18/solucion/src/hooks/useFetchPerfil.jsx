import { useEffect, useState } from "react";
import { fetchConToken } from "../utils/api";

// ⭐ CLASE 17 — el unico hook que pide una ruta PROTEGIDA.
// Fijate que no aparece la palabra "token" por ningun lado: de eso se
// encarga fetchConToken. Y si el access vencio, lo renueva y repite el
// pedido sin que este hook se entere.
function useFetchPerfil() {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respuesta = await fetchConToken("/auth/perfil");

        if (!respuesta.ok) {
          throw new Error("Tu sesion termino. Volve a iniciar sesion.");
        }

        const datos = await respuesta.json();
        setPerfil(datos.usuario);
      } catch (error) {
        setError(error.message || "Ocurrio un error en la API");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  return { perfil, loading, error };
}

export default useFetchPerfil;

// =====================================================================
//  ⭐ LA DEMO DEL RENOVADO AUTOMATICO
//
//  Poné JWT_EXPIRES=60s en el .env del back, logueate, esperá un minuto y
//  recargá esta pantalla. Mirá la pestaña Network:
//
//      GET /auth/perfil      -> 401
//      POST /auth/refresh    -> 200
//      GET /auth/perfil      -> 200   ← el reintento
//
//  Tres pedidos, y el usuario no vio nada. Este hook tiene UN fetch.
// =====================================================================
