import { useState } from "react";
import { URL_API } from "../../config/config";

function useActualizarProducto() {
    // estados
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    // funcion principal
    const actualizarProducto = async (id, datos) => {
        setLoading(true)
        setError(null)

        try {
            // http://localhost:3099/api
            const respuesta = await fetch(`${URL_API}/productos/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            })

            const resultado = await respuesta.json()

            if(!respuesta.ok){
                setError(resultado.error || "No se pudo actualizar el producto")
                return null
            }

            return resultado

        } catch (error) {
            setError(error.message || "No se pudo conectar con la API")
            return null
        } finally {
            setLoading(false)
        }
    }

    // return
    return { error, loading, actualizarProducto }

}

export default useActualizarProducto;