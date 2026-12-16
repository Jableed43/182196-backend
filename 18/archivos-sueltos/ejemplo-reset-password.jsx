import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../api";

// ⭐ BLOQUES 2 y 3 — la pantalla a la que lleva el link del mail
//
// El usuario llega acá desde el correo, con la URL:
//
//     http://localhost:5173/reset-password?token=abc123...
//
// Lo nuevo de la clase es leer ese `?token=` de la URL.
function ResetPassword() {
  // ⭐ BLOQUE 2 — useSearchParams devuelve una TUPLA, igual que useState:
  //    [losParametros, unaFuncionParaCambiarlos]. Solo usamos el primero.
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); // ⚠️ `null` si no está

  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // ⚠️ El caso borde PRIMERO. Alguien escribe la URL a mano, o el
  //    cliente de correo le recortó el link, y no hay token.
  if (!token) {
    return (
      <div className="caja">
        <h2>Link inválido</h2>
        <p>Ese link está incompleto. Pedí uno nuevo.</p>
        <Link to="/">Volver al inicio</Link>
      </div>
    );
  }

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      // ⭐ BLOQUE 3 — el token de la URL + la contraseña del formulario
      const datos = await api.post("/auth/reset-password", { token, password });
      setMensaje(datos.mensaje);
    } catch (e) {
      setError(e.message); // ⭐ el mensaje lo escribió el backend
    } finally {
      setEnviando(false);
    }
  };

  if (mensaje) {
    return (
      <div className="caja">
        <h2>Listo</h2>
        <p>{mensaje}</p>
        <Link to="/">Iniciar sesión</Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="caja">
      <h2>Nueva contraseña</h2>

      <input
        name="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder="contraseña nueva"
      />

      <button type="submit" disabled={enviando}>
        {enviando ? "Cambiando…" : "Cambiar contraseña"}
      </button>

      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default ResetPassword;

// =====================================================================
//  ⭐ `useSearchParams` DEVUELVE UNA TUPLA
//
//      const [searchParams, setSearchParams] = useSearchParams();
//
//  Igual que `useState`: un array con posiciones fijas. Acá solo
//  necesitamos leer, así que desestructuramos el primero y listo.
//
//  `.get("token")` lee UN parámetro. Si no está, devuelve `null` — no
//  lanza, no es `undefined`: `null`.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL `if (!token)` VA ARRIBA DE TODO, PERO DESPUES DE LOS HOOKS
//
//  Mirá el orden del archivo: primero TODOS los hooks, después el `if`
//  que devuelve temprano.
//
//  Si pusieras el `if` antes de los `useState`, en un render se llaman
//  cuatro hooks y en el otro uno, y React tira
//  *"Rendered fewer hooks than expected"*. Es la regla de los hooks de
//  la clase pasada, y acá se rompe sola si no prestás atención.
//
//  ---------------------------------------------------------------------
//  ⭐ LA DEMO DEL UN SOLO USO
//
//  Cambiá la contraseña, y después **volvé a cargar la misma URL** y
//  probá otra vez. Ahora dice "El link no sirve o ya venció".
//
//  El token se quemó al usarse. Eso es lo que hace que el link del mail
//  no sea una llave permanente.
//
//  ---------------------------------------------------------------------
//  🗣️ Y EL LINK NO LLEVA A LA API
//
//  Lleva acá, a una PANTALLA. Si el mail apuntara a la API, el usuario
//  hace click y recibe un JSON. Esta pantalla es la que después habla
//  con la API.
// =====================================================================
