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
        return res.status(400).json({error: error.message})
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

if (error.message?.includes("Boundary not found")) {
    return res.status(400).json({
        error: "No pongas el header Content-Type a mano, dejá que el cliente lo arme"
    })
}

    res.status(500).json({error: "Error interno del servidor"})

}