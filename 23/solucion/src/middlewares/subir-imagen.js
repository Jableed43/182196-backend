import multer from 'multer';

// Donde se guarda el archivo?
// se guarda en file.buffer
const almacenamiento = multer.memoryStorage();

// como se elige el tipo de archivo?
const filtro = (req, file, cb) => {
    const permitidos = ["image/jpeg", "image/png", "image/webp"]

    // camino positivo
    if(permitidos.includes(file.mimetype)){
        return cb(null, true)
    }

    // camino negativo
    const error = new Error(`Solo se aceptan imágenes (llegó ${file.mimetype})`)
    error.name = "ReglaDeNegocio"
    cb(error, false)

}

export const subida = multer({
    storage: almacenamiento,
    fileFilter: filtro,
    limits: {
        // ⬇️ PASO 2 (ver PASOS.md) — este numero dice 1 MB y el mensaje
        //    de manejar-errores.js dice "maximo 5 MB". Uno de los dos miente.
        fileSize: 5 * 1024 * 1024
    }
})