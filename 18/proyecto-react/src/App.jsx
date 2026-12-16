import { useState, useEffect } from "react";
import Login from "./components/Login";
import Registro from "./components/Registro";
import OlvidePassword from "./components/OlvidePassword";   // ⭐ CLASE 18
import Panel from "./components/Panel";
import Productos from "./components/Productos";
import { api, borrarTokens, hayToken } from "./api";
import "./App.css";

// App es el componente raíz: decide si mostrar el login o el panel,
// y nada más. No sabe nada de tokens: de eso se encarga api.js.
function App() {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(hayToken());
  const [modo, setModo] = useState("login"); // "login" | "registro" | "olvide"

  // ⭐ Al abrir la página: si hay token guardado, preguntamos quién es.
  //    Si el access venció, api.js lo renueva solo y esto funciona igual.
  useEffect(() => {
    if (!hayToken()) return;

    api
      .get("/auth/perfil")
      .then((datos) => setUsuario(datos.usuario))
      .catch(() => borrarTokens())
      .finally(() => setCargando(false));
  }, []);

  // ⚠️ Sin este `if` hay un parpadeo: por un instante le mostrás el
  //    login a alguien que YA está logueado.
  if (cargando) return <p className="aviso">Cargando…</p>;

  const salir = () => {
    borrarTokens();
    setUsuario(null);
  };

  return (
    <div className="app">
      <h1>Tienda</h1>

      {usuario ? (
        <Panel usuario={usuario} alSalir={salir} />
      ) : (
        <>
          {modo === "olvide" && (
            <OlvidePassword alVolver={() => setModo("login")} />
          )}
          {modo === "login" && <Login alEntrar={setUsuario} />}
          {modo === "registro" && <Registro alEntrar={setUsuario} />}

          {modo !== "olvide" && (
            <>
              {/* ⭐ Los dos formularios hacen lo MISMO contra endpoints
                  distintos: es el punto 6 del ejercicio de la clase 17. */}
              <button
                className="enlace"
                onClick={() => setModo(modo === "login" ? "registro" : "login")}
              >
                {modo === "login" ? "No tengo cuenta" : "Ya tengo cuenta"}
              </button>

              {/* ⭐ CLASE 18 — la puerta de entrada al flujo de reset */}
              <button className="enlace" onClick={() => setModo("olvide")}>
                Olvidé mi contraseña
              </button>
            </>
          )}
        </>
      )}

      <Productos />
    </div>
  );
}

export default App;

// =====================================================================
//  ⭐ LO QUE HAY QUE MIRAR DE ESTE ARCHIVO
//
//  **No aparece la palabra "token" ni una sola vez.** No hay ningún
//  `if (respuesta.status === 401)`. No hay headers.
//
//  Todo eso vive en api.js. Los componentes solo piden datos.
//
//  ---------------------------------------------------------------------
//  ⭐ EL `useEffect` DEL PRINCIPIO ES LA "SESION PERSISTENTE"
//
//  Recargás la página y seguís logueado. No porque el servidor se
//  acuerde —no se acuerda de nada— sino porque el token quedó en
//  localStorage y volvemos a preguntar quién es.
//
//  🗣️ Eso suele sorprender: "mantener la sesión" en el front es guardar
//     el token y volver a preguntar, nada más.
// =====================================================================
