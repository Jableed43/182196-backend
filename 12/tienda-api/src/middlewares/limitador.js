import rateLimit from "express-rate-limit"

// trabaja con un campo que es req.ip
// GLOBAL
export const limitador = rateLimit({
    windowMs: 60 * 1000, // 1 minuto
    // TODO - reemplazar luego de las pruebas limit 100 por 20.
    limit: 100,
    message: {
        error: "Demasiadas peticiones, Esperá un minuto"
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
})

// RUTAS
export const limitadorCreacion = rateLimit({
    windowMs: 60 * 1000,
    limit: 3,
    message: { error: "Demasiados intentos, esperá un minuto."}
})