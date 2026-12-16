// =====================================================================
//  PEGAR EN  src/utils/api.js , arriba del comentario final.
//
//  Es lo unico que se toca de ese archivo en toda la clase.
// =====================================================================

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
