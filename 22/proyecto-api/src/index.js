// =====================================================================
//  src/index.js — el servidor
// =====================================================================
//  ⚠️ MAQUETA de las clases 20-21: categorias y productos en Mongo,
//     ventas en Firestore. Sin login y sin imagenes. El integrador
//     (tienda-api) sigue donde estaba, en el puerto 3098. Este usa el 3099.
// =====================================================================

import express from "express";
import cors from "cors";

import { PORT } from "./config/config.js";
import { conectarDB } from "./config/db.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import ventaRoutes from "./routes/venta.routes.js";

const app = express();

app.use(cors());          // sin esto el navegador bloquea al front
app.use(express.json());  // sin esto req.body llega undefined

app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/ventas", ventaRoutes);     // ⭐ clase 21: estas viven en Firestore

// Cualquier otra ruta
app.use((req, res) => {
    res.status(404).json({ error: `No existe la ruta ${req.originalUrl}` });
});

await conectarDB();

app.listen(PORT, () => {
    console.log(`🚀 API de la maqueta escuchando en http://localhost:${PORT}/api`);
});
