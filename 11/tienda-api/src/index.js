// =====================================================================
//  src/index.js — EL PUNTO DE PARTIDA
//
//  Correlo así:   npm run dev
//
//  Esto es TODO lo que hay: un servidor que contesta la portada.
//  Las carpetas routes/, controllers/ y services/ están vacías, y las
//  llenamos hoy, de a un recurso por vez.
// =====================================================================

import express from "express";
import categoriaRoutes from "./routes/categoria.routes.js"
import { conectarDB } from "./config/db.js";

await conectarDB()

const app = express();

// Sin esto, req.body llega undefined en los POST y los PATCH.
app.use(express.json());


// ---------------------------------------------------------------------
//  La portada: lo único que ya funciona
// ---------------------------------------------------------------------

app.get("/", (req, res) => {
    res.json({
        api: "Tienda UTN",
        recursos: {
            categorias: "/api/categorias",
            productos: "/api/productos",
            usuarios: "/api/usuarios"
        }
    });
});




// ---------------------------------------------------------------------
//  TODO 1: conectar la base, antes de levantar el servidor
// ---------------------------------------------------------------------
//  El archivo ya está escrito y es el de la clase pasada:
//  src/config/db.js exporta una función.
//
//  ⚠️ Tiene que pasar ANTES del listen. Si el servidor acepta pedidos
//     mientras Mongoose todavía no conectó, la primera consulta se
//     queda esperando y no sabés por qué.
//
//  La base se llama "tienda_api". Para cargarle datos hay un script:
//  mirá los scripts del package.json.


// ---------------------------------------------------------------------
//  TODO 2: enchufar los routers, uno por recurso
// ---------------------------------------------------------------------
//  Van acá, y es UNA línea por recurso. Esta línea es la que decide el
//  prefijo de todas las rutas de ese router.
//
//  ⚠️ El prefijo se escribe en UN solo lugar. Si también lo escribís
//     adentro del router, la URL final queda duplicada y da 404. Es el
//     error más común del día.
//
//  Predicción antes de escribirlos: si el prefijo es "/api/categorias"
//  y adentro del router la ruta dice "/", ¿a qué URL responde?
//     Mi respuesta: ______


app.use("/api/categorias", categoriaRoutes)

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Tienda escuchando en http://localhost:${PORT}`);
});


// =====================================================================
//  EL CAMINO DE HOY — tres recursos, uno por vez
//
//    CATEGORÍA   el molde. Las tres capas, una por una, despacio, y
//                EN EL ORDEN EN QUE VIAJA UNA PETICIÓN:
//                  1. la ruta       ¿en qué URL?   ->  routes/
//                  2. el controller ¿qué contesto? ->  controllers/
//                  3. el service    ¿de dónde salen los datos? -> services/
//
//                Al terminar el 2 la URL ya contesta algo (inventado).
//                El 3 solo cambia de dónde salen los datos.
//
//    PRODUCTO    el mismo molde, más rápido, y dos cosas nuevas:
//                la referencia a categoría (populate) y una ruta fija.
//
//    USUARIO     solos. Ya es repetir el molde.
//
//  ⭐ LA REGLA: no se escribe la capa de abajo hasta que la de arriba
//     esté probada. Después de cada capa se pide la URL y se mira qué
//     contesta. Nada de escribir los nueve archivos y probar al final.
// =====================================================================
