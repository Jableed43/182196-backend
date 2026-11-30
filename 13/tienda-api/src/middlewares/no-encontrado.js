// =====================================================================
//  src/middlewares/no-encontrado.js
//
//  El 404 en JSON, para las rutas que no existen.
//
//  ⭐ NO TIENE next(), y está bien: si la petición llegó hasta acá,
//     ningún router la quiso. No hay nadie más abajo a quien pasarle.
// =====================================================================

export const noEncontrado = (req, res) => {
    res.status(404).json({
        error: `La ruta ${req.method} ${req.originalUrl} no existe en esta API`
    });
};

// ⚠️ EL ORDEN ES LA LÓGICA. Va DESPUÉS de los routers y ANTES del
//    manejador de errores. Si lo montás arriba de los routers, TODA la
//    API devuelve 404 — sin un error, sin un warning, sin nada.
