import rateLimit from "express-rate-limit"

// trabaja con un campo que es req.ip
// GLOBAL
export const limitador = rateLimit({
    windowMs: 60 * 1000, // 1 minuto
    limit: 100,   // ⭐ clase 13: subido para poder probar subidas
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