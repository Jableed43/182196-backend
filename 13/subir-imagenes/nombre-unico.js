// =====================================================================
//  nombre-unico.js
//
//  Una sola funcion, que usan TODOS los adaptadores. Por eso vive
//  afuera de ellos.
// =====================================================================

import path from "node:path";


export const nombreUnico = (originalname = "archivo") => {

    const extension = path.extname(originalname).toLowerCase() || ".jpg";

    return `${Date.now()}-${crypto.randomUUID()}${extension}`;
};


// =====================================================================
//  POR QUE NO USAMOS EL NOMBRE QUE MANDO EL CLIENTE
//
//  Dos razones, y son distintas:
//
//  1. SE PISAN. Dos usuarios suben "foto.jpg" y el segundo borra al
//     primero. Sin error y sin aviso: la imagen del primero ya no esta.
//
//  2. ES TEXTO QUE ELIGE UN DESCONOCIDO. Podria mandar "../../index.js"
//     y, segun como lo uses, escribir donde no debe.
//
//  Date.now() ordena por fecha y crypto.randomUUID() (nativo de Node,
//  no se instala nada) garantiza que no choquen ni en el mismo
//  milisegundo.
//
//  La extension se conserva SOLO para que el navegador sepa que es.
//  El || ".jpg" cubre el caso raro de un archivo sin extension.
// =====================================================================
