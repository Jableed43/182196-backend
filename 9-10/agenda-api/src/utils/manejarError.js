// =====================================================================
//  utils/manejarError.js
//
//  Un solo lugar que traduce los errores de Mongoose a códigos HTTP.
//  Sin esto, los mismos tres if se repiten en las siete rutas.
// =====================================================================

export const manejarError = (error, res) => {

    // 1. El id de la URL no tiene forma de ObjectId
    //    Ej: /contactos/abc  →  no existe ningún id así, es imposible
    if (error.name === "CastError") {
        return res.status(400).json({
            error: "Ese id no tiene un formato válido",
            recibido: error.value
        });
    }

    // 2. Se rompió una regla del schema (required, min, match, enum...)
    if (error.name === "ValidationError") {
        return res.status(400).json({
            error: "Los datos no son válidos",
            detalles: Object.values(error.errors).map(e => e.message)
        });
    }

    // 3. Valor duplicado en un campo unique
    if (error.code === 11000) {
        return res.status(400).json({
            error: "Ya existe un contacto con ese dato",
            campo: Object.keys(error.keyPattern)[0]
        });
    }

    // 4. Cualquier otra cosa: la culpa es nuestra
    console.error(error);            // al log del servidor, para nosotros
    res.status(500).json({ error: "Error interno del servidor" });
};

// 🗣️ Los tres primeros son 400: el cliente mandó algo mal.
//    El último es 500: se rompió acá.
//
//    Y fijate que el detalle técnico del 500 va al console.error, no a
//    la respuesta. Al cliente nunca se le manda el stack trace: le
//    estarías contando cómo está hecho tu sistema por dentro.
