// =====================================================================
//  src/index.js — el arranque
//
//  Correlo así:     npm run dev
//  Antes, una vez:  npm run seed
//
//  Este es el punto donde quedamos la clase pasada: categoría y
//  producto, cada uno en sus tres capas. Hoy no agregamos recursos
//  nuevos: agregamos CAPAS QUE SE CRUZAN ANTES de llegar al router.
// =====================================================================

import express from "express";

import { conectarDB } from "./config/db.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import { registrar } from "./middlewares/registrar.js";
import { manejarErrores } from "./middlewares/manejar-errores.js";
import { noEncontrado } from "./middlewares/no-encontrado.js";   // ⭐ clase 13
import { limitador } from "./middlewares/limitador.js";
import { PORT } from "./config/config.js";


// 1 · PRIMERO la base
await conectarDB();

// 2 · La aplicación
const app = express();

app.use(registrar);

app.use(limitador)

// Sin esto, req.body llega undefined en los POST y los PATCH.
app.use(express.json());


// 3 · La portada
app.get("/", (req, res) => {
    res.json({
        api: "Tienda UTN",
        recursos: {
            categorias: "/api/categorias",
            productos: "/api/productos"
        }
    });
});


// 4 · ⭐ Enchufar los routers
//
//     Acá se decide el prefijo de cada recurso. Las rutas adentro del
//     router son relativas: "/" y "/:id".
//
//        app.use("/api/categorias", categoriaRoutes)
//                       │                  │
//                       │                  └─ el router con sus 5 rutas
//                       └─ el prefijo de todas ellas
//
//     Resultado:  GET /api/categorias      ->  router "/"     ->  listar
//                 GET /api/categorias/7    ->  router "/:id"  ->  obtener

app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos",  productoRoutes);

// 🗣️ El recurso `usuario` todavía no tiene rutas. El modelo está escrito
//    y el seed le carga tres registros, porque lo vamos a necesitar en
//    la clase de autenticación (JWT). Hoy no lo tocamos.


// Si llegó hasta acá, ningún router la quiso.
app.use(noEncontrado)

// Y este EL ÚLTIMO SIEMPRE: el de los 4 parámetros.
app.use(manejarErrores)

// 5 · A escuchar


app.listen(PORT, () => {
    console.log(`🚀 Tienda escuchando en http://localhost:${PORT}`);
});


// =====================================================================
//  ✅ EL CAMINO DE UNA PETICIÓN
//
//    POST /api/productos
//         │
//         ├─ express.json()                          lee el body
//         │
//         ├─ app.use("/api/productos", productoRoutes)   ¿empieza así? sí
//         │     └─ router.post("/")                  método y ruta coinciden
//         │           └─ productoController.crear     lee req.body, elige 201
//         │                 └─ productoService.crear  verifica la categoría
//         │                       └─ Producto.create()    guarda
//
//  Cada capa habla SOLO con la de abajo. Un controller nunca toca el
//  modelo; una ruta nunca toca un service.
// =====================================================================
