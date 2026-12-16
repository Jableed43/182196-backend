import { useState, useEffect } from "react";
import { api } from "../api";

// ⭐ BLOQUE 1 DEL APUNTE — el custom hook
//
// Un custom hook es una función que empieza con `use` y que encapsula
// lógica CON ESTADO para poder reusarla. Acá encapsulamos las tres
// cosas que se repiten en TODO componente que pide datos:
//
//      los datos · el error · el "estoy cargando"
//
// Sin el hook, eso son 3 useState + 1 useEffect en cada componente.
export const useApi = (ruta) => {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // ⚠️ `cancelado` evita el aviso de React cuando el componente se
    //    desmonta antes de que llegue la respuesta.
    let cancelado = false;

    api
      .get(ruta)
      .then((respuesta) => {
        if (!cancelado) setDatos(respuesta);
      })
      .catch((e) => {
        if (!cancelado) setError(e.message);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
    // ⭐ `ruta` en el array: si cambia, vuelve a pedir. Si ponés [] el
    //    hook se queda pegado a la primera ruta para siempre.
  }, [ruta]);

  // ⚠️ Ojo: no reseteamos `cargando` a true al principio del efecto.
  //    Hacerlo dispara un render extra y el linter lo marca. Para esta
  //    clase alcanza, porque la ruta no cambia. Si la cambiaras en
  //    caliente, verías los datos viejos un instante.

  return { datos, error, cargando };
};

export default useApi;

// =====================================================================
//  ⭐ POR QUE ESTE HOOK NO SABE NADA DE TOKENS
//
//  Porque usa `api.get`, no `fetch`. El header Authorization y el
//  renovado automático ya viven en api.js.
//
//  Dos capas, cada una con un trabajo:
//
//      api.js    → QUIEN soy  (token, header, renovado)
//      useApi    → COMO pido  (datos, error, cargando)
//
//  Si el hook llamara a `fetch` directo, perdería las dos cosas y
//  tendrías que repetirlas acá adentro.
//
//  ---------------------------------------------------------------------
//  ⚠️ ES UN HOOK, ASI QUE VALEN LAS REGLAS DE LOS HOOKS
//
//  Se llama en el cuerpo del componente, arriba de todo. NO adentro de
//  un `if`, ni de un `for`, ni dentro de un handler. React identifica
//  cada hook por su ORDEN de llamada: si un `if` lo saltea un render,
//  se corren los estados entre sí.
//
//  ---------------------------------------------------------------------
//  💡 LO QUE DELIBERADAMENTE NO HACE
//
//  No sirve para POST. Un POST no se dispara al montar el componente:
//  se dispara cuando el usuario toca un botón. Eso va con `api.post`
//  dentro del handler, como en Login.jsx y Registro.jsx.
//
//  Un hook para pedir datos y un handler para mandar datos: son dos
//  momentos distintos, y mezclarlos es el error más común.
// =====================================================================
