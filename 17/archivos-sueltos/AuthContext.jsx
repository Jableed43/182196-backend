// Maneja el contexto del usuario: de esta forma cualquier componente
// puede saber quien esta logueado sin que se lo pasen por props.

// El warning de "Fast Refresh" pide separar el Provider y el hook en
// archivos distintos. Aca los dejamos juntos a proposito (mismo patron que
// todas las clases anteriores): solo afecta que, en desarrollo, editar este
// archivo recarga la pagina entera en vez de conservar el estado.
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { URL_API, guardarTokens, borrarTokens } from "../utils/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // localStorage te asegura que aunque se refresque la pantalla la sesion
  // se mantenga. Acá guardamos DOS cosas distintas:
  //   · el usuario  -> para mostrarlo en pantalla
  //   · los tokens  -> para que el back nos deje entrar (están en utils/api.js)
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  const [error, setError] = useState(null);

  const guardarSesion = ({ usuario, accessToken, refreshToken }) => {
    setUsuario(usuario);
    localStorage.setItem("usuario", JSON.stringify(usuario));
    guardarTokens({ accessToken, refreshToken });
  };

  const login = async (email, password) => {
    setError(null);

    // ⚠️ fetch NO tira error con un 401 ni con un 400. Hay que mirar .ok
    const respuesta = await fetch(`${URL_API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      setError(datos.error || "Email o contraseña incorrectos");
      return false;
    }

    guardarSesion(datos);
    return true;
  };

  const registrar = async (nombre, email, password) => {
    setError(null);

    const respuesta = await fetch(`${URL_API}/auth/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, password }),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      // El back manda `detalles` cuando la validacion de Zod rechaza algo:
      // un array de { campo, mensaje }. Mostramos los mensajes, no el objeto.
      const detalles = datos.detalles?.map((d) => d.mensaje).join(" · ");
      setError(detalles || datos.error || "No se pudo crear la cuenta");
      return false;
    }

    guardarSesion(datos);
    return true;
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem("usuario");
    borrarTokens();
  };

  return (
    <AuthContext.Provider value={{ usuario, error, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}

// =====================================================================
//  ⭐ POR QUE EL USUARIO VA EN EL CONTEXT Y NO EN App.jsx
//
//  El Layout necesita saber quien esta logueado (para el "Hola, fulano").
//  La pantalla de productos tambien (para mostrar los botones de editar).
//  Si el usuario vive en App, hay que pasarlo por props a cada una, y a
//  los hijos de cada una. Eso es prop drilling.
//
//  Con el Context el dato esta UNA vez y cada componente lo pide con
//  useAuth() desde donde esté.
//
//  🗣️ Mismo patron que el ThemeContext del otro cuatrimestre: Provider que
//     envuelve, hook que lee.
// =====================================================================
