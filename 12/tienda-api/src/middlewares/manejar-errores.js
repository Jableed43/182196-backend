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

    res.status(500).json({error: "Error interno del servidor"})

}