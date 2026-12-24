// =====================================================================
//  src/index.js — el servidor
// =====================================================================
//  ⚠️ MAQUETA. Viene de la clase 20 ANDANDO: categorias y productos en
//     Mongo. Hoy le agregamos ventas, que van a vivir en Firestore.
//     Las dos lineas que faltan se escriben en vivo al final del bloque 2.
// =====================================================================

import express from "express";
import cors from "cors";

import { PORT } from "./config/config.js";
import { conectarDB } from "./config/db.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import ventaRoutes from "./routes/venta.routes.js"

const app = express();

app.use(cors());          // sin esto el navegador bloquea al front
app.use(express.json());  // sin esto req.body llega undefined

app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/ventas", ventaRoutes);

// Cualquier otra ruta
app.use((req, res) => {
    res.status(404).json({ error: `No existe la ruta ${req.originalUrl}` });
});

await conectarDB();

app.listen(PORT, () => {
    console.log(`🚀 API de la maqueta escuchando en http://localhost:${PORT}/api`);
});
