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
import cors from "cors";                                      // ⭐ CLASE 17

import { conectarDB } from "./config/db.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import { registrar } from "./middlewares/registrar.js";
import { manejarErrores } from "./middlewares/manejar-errores.js";
import { limitador } from "./middlewares/limitador.js";
import { PORT } from "./config/config.js";
import { noEncontrado } from "./middlewares/no-encontrado.js";
import authRoutes from "./routes/auth.routes.js"

// 1 · PRIMERO la base
await conectarDB();

// 2 · La aplicación
const app = express();

// ⭐⭐ CLASE 17 — CORS. VA ARRIBA DE TODO, ANTES QUE CUALQUIER RUTA.
//
//  El navegador bloquea los pedidos de una pagina servida en un origen
//  hacia otro origen distinto, salvo que el servidor diga que si.
//  "Origen" = protocolo + dominio + puerto, los tres.
//
//      http://localhost:5173   (el front de Vite)
//      http://localhost:3098   (esta API)
//                      ^^^^ puerto distinto = ORIGEN distinto
//
//  ⚠️ Fijate que la API responde igual de bien: el que bloquea es el
//     NAVEGADOR, no el servidor. Por eso en Postman anda y en React no.
// 🕳️ HUECO 2 — CORS abierto. Asi queda cuando alguien "lo hace andar".
app.use(cors());

// La version correcta, la que escribieron en la clase 17, esta comentada:
// app.use(cors({
//     origin: process.env.CORS_ORIGEN?.split(",") || "http://localhost:5173",
//     credentials: true
// }));

app.use(registrar);

// 🕳️ HUECO 5 — el limitador de la clase 12, apagado.
// app.use(limitador)

// Sin esto, req.body llega undefined en los POST y los PATCH.
app.use(express.json());

// ⭐ CLASE 13 · solo para el adaptador `local`: publicar la carpeta.
//
//    express.static sirve archivos tal cual están: lo que esté en
//    uploads/foto.jpg se puede pedir en /uploads/foto.jpg
//
//    ⚠️ Sin esta línea, la URL que devuelve storage/local.js da 404: el
//       archivo está en el disco, pero nadie lo publica.
//
//    💡 Es la ÚNICA línea del proyecto que existe por un adaptador. Con
//       Supabase o Firebase los archivos los sirve el storage.
const CARPETA_IMAGENES = process.env.CARPETA_IMAGENES || "uploads";

if ((process.env.STORAGE || "local") === "local") {
    app.use(`/${CARPETA_IMAGENES}`, express.static(CARPETA_IMAGENES));
}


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
app.use("/api/auth", authRoutes)

// 🗣️ El recurso `usuario` todavía no tiene rutas. El modelo está escrito
//    y el seed le carga tres registros, porque lo vamos a necesitar en
//    la clase de autenticación (JWT). Hoy no lo tocamos.

app.use(noEncontrado)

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
