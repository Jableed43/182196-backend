import path from "node:path"

export const nombreUnico = (originalname = "archivo") => {
    // ⭐ EL `|| ".jpg"` NO ES PARANOIA: path.extname() DEVUELVE "" .
    //
    //  Si el archivo llega sin extensión (pasa: capturas de pantalla
    //  renombradas, descargas, archivos armados por un script), extname
    //  devuelve la cadena vacía y el nombre queda SIN extensión.
    //
    //  ⚠️ Y entonces el navegador no sabe qué es y la DESCARGA en vez de
    //     mostrarla. El archivo está bien, la imagen "no se ve", y el
    //     bug parece estar en el storage.
    //
    //  💡 El filtro de subir-imagen.js ya garantizó que sea una imagen
    //     (mira el mimetype, no el nombre), así que suponer ".jpg" acá
    //     es razonable. La extensión es una pista para el navegador,
    //     no la verdad sobre el archivo.
    const extension = path.extname(originalname).toLowerCase() || ".jpg";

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