// =====================================================================
//  src/api.js — EL ARCHIVO IMPORTANTE DE TODA LA CLASE
//
//  Un solo lugar donde:
//    · se guarda el token
//    · se le pega el header Authorization a cada pedido
//    · se renueva el token solo cuando vence
//
//  El resto de la app NO sabe que existen los tokens. Solo llama a
//  `api.get("/productos")` y listo.
// =====================================================================

const URL_BASE = import.meta.env.VITE_API_URL || "http://localhost:3098/api";

// ---------------------------------------------------------------------
//  Dónde viven los tokens
// ---------------------------------------------------------------------

export const guardarTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem("access", accessToken);
  localStorage.setItem("refresh", refreshToken);
};

export const borrarTokens = () => {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
};

const leerAccess = () => localStorage.getItem("access");
const leerRefresh = () => localStorage.getItem("refresh");

export const hayToken = () => Boolean(leerAccess());

// ---------------------------------------------------------------------
//  El pedido, en crudo
// ---------------------------------------------------------------------

const pedir = async (ruta, opciones = {}) => {
  const token = leerAccess();
  const cabeceras = { ...opciones.headers };

  // ⭐ Solo ponemos Content-Type si el cuerpo es JSON.
  //    Con FormData NO va: lo arma el navegador con su boundary.
  if (opciones.body && !(opciones.body instanceof FormData)) {
    cabeceras["Content-Type"] = "application/json";
  }

  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }

  return await fetch(`${URL_BASE}${ruta}`, { ...opciones, headers: cabeceras });
};

// ---------------------------------------------------------------------
//  ⭐⭐ El pedido con renovación automática
// ---------------------------------------------------------------------

let renovando = null; // ver la nota "LA ESTAMPIDA" abajo

const renovar = async () => {
  const refresh = leerRefresh();
  if (!refresh) return false;

  const respuesta = await fetch(`${URL_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: refresh }),
  });

  if (!respuesta.ok) {
    borrarTokens();
    return false;
  }

  guardarTokens(await respuesta.json());
  return true;
};

const pedirConRenovacion = async (ruta, opciones = {}) => {
  const respuesta = await pedir(ruta, opciones);

  if (respuesta.status !== 401) return respuesta;

  // ⭐ Si ya hay una renovación en curso, esperamos ESA. No arrancamos otra.
  renovando = renovando || renovar();
  const sirvio = await renovando;
  renovando = null;

  if (!sirvio) return respuesta; // el refresh tampoco sirve: sesión terminada

  // ⭐ Y ahora el reintento, que es lo que hace que el usuario no vea nada.
  return await pedir(ruta, opciones);
};

// ---------------------------------------------------------------------
//  La interfaz que usa el resto de la app
// ---------------------------------------------------------------------

const json = async (respuesta) => {
  if (respuesta.status === 204) return null;

  const datos = await respuesta.json().catch(() => ({}));

  // ⚠️ fetch NO tira error con un 404 o un 500. Lo convertimos acá.
  if (!respuesta.ok) {
    const error = new Error(datos.error || "Algo salió mal");
    error.status = respuesta.status;
    error.detalles = datos.detalles;
    throw error;
  }

  return datos;
};

const conCuerpo = (metodo) => (ruta, cuerpo) =>
  pedirConRenovacion(ruta, {
    method: metodo,
    body: cuerpo instanceof FormData ? cuerpo : JSON.stringify(cuerpo),
  }).then(json);

export const api = {
  get: (ruta) => pedirConRenovacion(ruta).then(json),
  post: conCuerpo("POST"),
  patch: conCuerpo("PATCH"),
  delete: (ruta) => pedirConRenovacion(ruta, { method: "DELETE" }).then(json),
};

// =====================================================================
//  ⭐⭐ POR QUE TODO PASA POR ACA
//
//  La alternativa es poner el `fetch` y el header en cada componente:
//
//      fetch("http://localhost:3098/api/productos", {
//        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` }
//      })
//
//  Eso funciona... hasta que tenés quince componentes. Entonces:
//
//    · la URL del backend está escrita quince veces
//    · el header está escrito quince veces
//    · y cuando el token vence, hay quince lugares donde renovarlo
//
//  Con este archivo, la renovación está escrita UNA vez y los quince
//  componentes la aprovechan sin saber que existe.
//
//  🗣️ Es exactamente la misma idea que un middleware en el back: algo
//     que se pone en el medio del camino y le pasa a todos los pedidos.
//     Del lado del cliente se le suele llamar **interceptor**.
//
//  ---------------------------------------------------------------------
//  ⭐⭐ EL RENOVADO AUTOMATICO, PASO A PASO
//
//      1. el pedido sale con el access token
//      2. el back contesta 401 (venció)
//      3. api.js manda el refresh token a /auth/refresh
//      4. guarda el par nuevo
//      5. **repite el pedido original**
//      6. el componente recibe la respuesta buena
//
//  El componente nunca se entera de que hubo un 401. No tiene un `if`
//  para eso. Esa es toda la gracia.
//
//  ⚠️ El paso 5 es el que se olvida. Sin el reintento renovás el token,
//     pero el pedido que falló sigue fallando y el usuario ve un error
//     igual.
//
//  ---------------------------------------------------------------------
//  ⭐ LA ESTAMPIDA, Y POR QUE ESTA LA VARIABLE `renovando`
//
//  Si la página hace tres pedidos al mismo tiempo y el token está
//  vencido, los tres reciben 401 y los tres arrancan a renovar.
//
//  Y con la ROTACION del back eso es un desastre: el primero invalida
//  el refresh token, y los otros dos se encuentran con que el suyo ya
//  no está en la lista → 401 → **sesión cerrada sin motivo**.
//
//  `renovando` guarda la promesa de la renovación en curso. El segundo
//  y el tercero esperan ESA en vez de empezar otra.
//
//  🗣️ Se llama "thundering herd". Es el primer problema que aparece en
//     el front por una decisión del back, y es un buen ejemplo de por
//     qué conviene entender las dos puntas.
//
//  ---------------------------------------------------------------------
//  ⚠️ `localStorage` NO ES EL LUGAR MAS SEGURO
//
//  Cualquier JavaScript que corra en la página lo puede leer, incluido
//  el de una librería que instalaste sin mirar. Si te roban el refresh
//  token de ahí, lo tienen 7 días.
//
//  Lo más seguro es una cookie `httpOnly`: el navegador la manda sola y
//  el JavaScript **no la puede leer**. Pero obliga a tocar el back
//  (cookie-parser, `credentials: "include"`, y CORS con
//  `credentials: true`), y por eso hoy usamos localStorage.
//
//  💡 Sabelo y decilo. Es lo que diferencia "lo hice andar" de "sé lo
//     que estoy haciendo".
// =====================================================================
