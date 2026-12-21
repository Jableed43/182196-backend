// =====================================================================
//  src/seed.js — datos de arranque. Se corre con: npm run seed
// =====================================================================

import mongoose from "mongoose";

import { conectarDB } from "./config/db.js";
import Categoria from "./models/categoria.js";

await conectarDB();

await Categoria.deleteMany({});

await Categoria.insertMany([
    { nombre: "almacen" },
    { nombre: "bebidas" },
    { nombre: "limpieza", activa: false },
]);

console.log("🌱 Listo: 3 categorias");

await mongoose.disconnect();
