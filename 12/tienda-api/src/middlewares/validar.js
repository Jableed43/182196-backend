import { validationResult } from "express-validator";

export const validar = (req, res, next) => {
    const resultado = validationResult(req)

    if(resultado.isEmpty()) return next() // no hay nada anotado, sigue adelante

    const detalles = resultado.array().map((error) => ({
        campo: error.path,
        mensaje: error.msg
    }))
    console.log({detalles})
    res.status(400).json({error: "Datos invalidos", detalles})
}