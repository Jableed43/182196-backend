import path from "node:path"

export const nombreUnico = (originalname = "archivo") => {
    const extension = path.extname(originalname).toLowerCase();
    return `${Date.now()}-${crypto.randomUUID()}${extension}`
}

// =====================================================================
//  ⚠️ POR QUÉ NO USAMOS EL NOMBRE QUE MANDÓ EL CLIENTE
//
//  Dos razones, y son distintas:
//
//  1. SE PISAN. Dos alumnos suben "foto.jpg" y el segundo borra al
//     primero. Sin error, sin aviso: la imagen del primero simplemente
//     ya no está.
//
//  2. ES TEXTO QUE ELIGE UN DESCONOCIDO. Podría mandar "../../index.js"
//     y, según cómo lo uses, escribir donde no debe.
//
//  💡 Date.now() ordena por fecha y crypto.randomUUID() (nativo de
//     Node, no se instala nada) garantiza que no choquen ni en el mismo
//     milisegundo.
//
//  💡 La extensión se conserva SOLO para que el navegador sepa qué es.
//     El `|| ".jpg"` es para el caso raro de un archivo sin extensión.
// =====================================================================