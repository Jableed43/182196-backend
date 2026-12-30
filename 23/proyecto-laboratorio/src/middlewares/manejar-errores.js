export const manejarErrores = (error, req, res, next) => {
    console.error(error.name, "----", error.message)

    if(error.name === "ValidationError"){
        const detalles = Object.values(error.errors).map((error) => error.message)
        return res.status(400).json({ error: "Datos inválidos", detalles })
    }

    if(error.name === "CastError"){
        return res.status(400).json({
            error: `El valor "${error.value}" no es valido para el campo ${error.path}`
        })
    }

    if(error.code === 11000){
        console.log(error.keyValue)
        const campo = Object.keys(error.keyValue)[0]
        return res.status(409).json({
            error: `Ya existe un registro con ese ${campo}: ${error.keyValue[campo]}`
        })
    }

    if(error.name === "ReglaDeNegocio"){

        // ⭐ CLASE 15: `error.status || 400`.
        //
        //  Hasta hoy toda regla de negocio rota era un 400: "mandaste algo
        //  que no se puede". El login rompe eso: "email o contraseña
        //  incorrectos" NO es un dato mal formado, es 401 ("no sé quién
        //  sos").
        //
        //  Sin el `|| `, un login fallido contesta 400 y el front no sabe
        //  que tiene que mandar al usuario a loguearse de nuevo.
        return res.status(error.status || 400).json({error: error.message})
    }

    if (error.name === "MulterError") {

    const mensajes = {
        LIMIT_FILE_SIZE:       "El archivo es demasiado grande (maximo 5 MB)",
        LIMIT_UNEXPECTED_FILE: `No esperabamos un archivo en el campo "${error.field}"`,
        LIMIT_FILE_COUNT:      "Demasiados archivos"
    };

    return res.status(400).json({
        error: mensajes[error.code] || "Error al procesar el archivo",
        codigo: error.code
    });
}

    // ⭐ EL ERROR QUE MÁS LES VA A PASAR EN POSTMAN
    //
    //  Un multipart viaja con una "frontera" (boundary): un texto al azar
    //  que marca dónde empieza y termina cada campo. Va DENTRO del
    //  Content-Type, y lo inventa el cliente al armar el cuerpo:
    //
    //      Content-Type: multipart/form-data; boundary=----1a2b3c
    //
    //  Si escribís el header a mano, ponés "multipart/form-data" pelado:
    //  el cuerpo no declara frontera y el parser no puede cortar nada.
    //
    //  ⚠️ Sin este `if`, eso cae en el 500 de abajo: le decís "error
    //     interno del servidor" a alguien que escribió mal un header, y
    //     se pasan media hora buscando el bug en el backend.
    //
    //  🗣️ En Postman: Body → form-data, y NO toques la pestaña Headers.
    //     Postman arma el Content-Type con su boundary.
    //
    //  💡 No es un MulterError: es un Error comun del parser, así que lo
    //     reconocemos por el mensaje y tiene que ir DESPUÉS del bloque
    //     de Multer pero ANTES del 500.
    if (error.message?.includes("Boundary not found")) {
        return res.status(400).json({
            error: "No pongas el header Content-Type a mano, dejá que el cliente lo arme"
        })
    }

    res.status(500).json({error: "Error interno del servidor"})

}