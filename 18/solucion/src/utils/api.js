// =====================================================================
//  src/utils/api.js — la URL del backend y el fetch que lleva el token
// =====================================================================
//  Vite solo expone al cliente las variables de entorno que empiezan con
//  "VITE_" — cualquier otro nombre queda undefined en el navegador. Se
//  definen en ".env" (local, no se sube a git) y, en produccion, en el
//  panel del hosting (Vercel -> Settings -> Environment Variables).
// =====================================================================

export const URL_API = import.meta.env.VITE_API_URL || "http://localhost:3098/api";

// ---------------------------------------------------------------------
//  Donde viven los tokens
// ---------------------------------------------------------------------

export const guardarTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem("access", accessToken);
  localStorage.setItem("refresh", refreshToken);
};

export const borrarTokens = () => {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
};

export const hayToken = () => Boolean(localStorage.getItem("access"));

// ---------------------------------------------------------------------
//  fetchConToken — un fetch normal, con el header Authorization puesto
// ---------------------------------------------------------------------
//  Los endpoints publicos (login, registro, el catalogo) NO lo usan:
//  usan fetch pelado, como en todas las clases anteriores.
//  Este es solo para las rutas que piden estar logueado.
// ---------------------------------------------------------------------

const pedir = (ruta, opciones = {}) => {
  const token = localStorage.getItem("access");
  const headers = { ...opciones.headers };

  // ⭐ Solo ponemos Content-Type si el cuerpo es JSON.
  //    Con FormData NO va: lo arma el navegador, porque le agrega el
  //    boundary, que vos no podes escribir. Es el 400 de la clase 13.
  if (opciones.body && !(opciones.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(`${URL_API}${ruta}`, { ...opciones, headers });
};

// ⭐ CLASE 17 — la renovacion automatica.
//    Si el access token vencio, el back contesta 401. Mandamos el refresh,
//    guardamos el par nuevo y REPETIMOS el pedido original.
let renovando = null;

const renovar = async () => {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) return false;

  const respuesta = await fetch(`${URL_API}/auth/refresh`, {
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

export const fetchConToken = async (ruta, opciones = {}) => {
  const respuesta = await pedir(ruta, opciones);

  if (respuesta.status !== 401) return respuesta;

  // ⭐ Si ya hay una renovacion en curso, esperamos ESA. No arrancamos otra.
  renovando = renovando || renovar();
  const sirvio = await renovando;
  renovando = null;

  if (!sirvio) return respuesta; // el refresh tampoco sirve: sesion terminada

  return pedir(ruta, opciones); // ⭐ el reintento, que es el que lo hace invisible
};

// ---------------------------------------------------------------------
//  ⭐ CLASE 18 — armarFormData: de un objeto plano al cuerpo con archivo
// ---------------------------------------------------------------------
//  Cuando el pedido lleva un archivo, el cuerpo no puede ser JSON: un
//  JSON es texto y un archivo son bytes. Va como FormData, que es el
//  mismo formato que manda un <form> de HTML de toda la vida.
//
//  ⚠️ Los campos vacios NO se agregan. Un FormData manda "" y "" NO es
//     lo mismo que no mandar nada: el validator lo recibe, lo mide y te
//     contesta "el nombre necesita al menos 3 caracteres". En un PATCH
//     eso te rompe el formulario entero por un campo que no tocaste.

export const armarFormData = (datos) => {
  const cuerpo = new FormData();

  Object.entries(datos).forEach(([clave, valor]) => {
    if (valor === "" || valor === null || valor === undefined) return;
    cuerpo.append(clave, valor);
  });

  return cuerpo;
};

// =====================================================================
//  ⭐ POR QUE ESTO ESTA EN UN ARCHIVO APARTE
//
//  La alternativa es escribir el header en cada hook:
//
//      fetch(`${URL_API}/productos`, {
//        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` }
//      })
//
//  Funciona... hasta que tenes quince hooks. Entonces el header esta
//  escrito quince veces, y cuando el token vence hay quince lugares
//  donde renovarlo.
//
//  🗣️ Es la misma idea que un middleware en el back: algo que se pone en
//     el medio del camino. Del lado del cliente se le dice interceptor.
//
//  ⚠️ `localStorage` lo puede leer cualquier JavaScript de la pagina. Lo
//     mas seguro es una cookie httpOnly, pero obliga a tocar el back. Hoy
//     usamos localStorage y lo sabemos.
// =====================================================================
