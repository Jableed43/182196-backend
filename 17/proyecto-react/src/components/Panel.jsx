import { useState } from "react";
import { api } from "../api";

// Lo que ve alguien logueado. Recibe el usuario por props: no lo
// consulta de nuevo.
function Panel({ usuario, alSalir }) {
  const [mensaje, setMensaje] = useState(null);

  const cerrarSesion = async () => {
    // ⭐ Avisarle al back, para que borre el refresh token de la base.
    //    Esta es la mitad que todos se olvidan.
    await api
      .post("/auth/logout", { refreshToken: localStorage.getItem("refresh") })
      .catch(() => {});

    alSalir(); // y la otra mitad: borrar del localStorage
  };

  const crearProducto = async () => {
    setMensaje(null);

    const cuerpo = new FormData();
    cuerpo.append("codigo", `REACT-${Date.now().toString().slice(-5)}`);
    cuerpo.append("nombre", "Creado desde React");
    cuerpo.append("precio", "1500");

    try {
      const producto = await api.post("/productos", cuerpo);
      setMensaje(`Creado: ${producto.codigo}`);
    } catch (e) {
      // ⭐ 403 = estás logueado, pero tu rol no alcanza
      setMensaje(
        e.status === 403
          ? "Tu rol no puede crear productos (hace falta admin o vendedor)"
          : e.message,
      );
    }
  };

  return (
    <div className="caja">
      <h2>Hola, {usuario.nombre || usuario.email}</h2>
      <p>
        rol: <strong>{usuario.rol}</strong>
      </p>

      <button onClick={crearProducto}>Crear un producto</button>
      <button onClick={cerrarSesion} className="secundario">
        Cerrar sesión
      </button>

      {mensaje && <p className="aviso">{mensaje}</p>}
    </div>
  );
}

export default Panel;

// =====================================================================
//  ⚠️ EL ROL QUE SE MUESTRA SALE DEL TOKEN, NO DE LA BASE
//
//  Si le cambiás el rol a alguien mientras está logueado, acá vas a
//  seguir viendo el rol viejo hasta que el token venza, aunque el
//  backend ya lo trate distinto.
//
//  Es la lección de la clase 16 —el rol viaja dentro del token— hecha
//  visible en pantalla.
//
//  ---------------------------------------------------------------------
//  ⭐ EL LOGOUT TIENE DOS MITADES
//
//    · avisarle al back      → borra el refresh token de la base
//    · borrar el localStorage → corta la sesión en este navegador
//
//  Si falta la primera, el refresh viejo sirve 7 días más.
//  Si falta la segunda, tocan "salir" y siguen adentro.
// =====================================================================
