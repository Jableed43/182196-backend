// =====================================================================
//  src/seed.js — datos de arranque, para no empezar con la pantalla
//  vacia. Se corre con: npm run seed
// =====================================================================

import mongoose from "mongoose";

import { conectarDB } from "./config/db.js";
import Categoria from "./models/categoria.js";
import Producto from "./models/producto.js";

await conectarDB();

await Producto.deleteMany({});
await Categoria.deleteMany({});

const categorias = await Categoria.insertMany([
    { nombre: "almacen" },
    { nombre: "bebidas" },
    { nombre: "limpieza", activa: false },
]);

// Buscamos el _id de la categoria que queremos referenciar.
const almacen = categorias.find((c) => c.nombre === "almacen");
const bebidas = categorias.find((c) => c.nombre === "bebidas");

await Producto.insertMany([
    { nombre: "Yerba 1kg", precio: 4200, categoria: almacen._id },
    { nombre: "Fideos 500g", precio: 1350, categoria: almacen._id },
    { nombre: "Agua mineral 2L", precio: 1800, categoria: bebidas._id },
]);

console.log("🌱 Listo: 3 categorias y 3 productos");

await mongoose.disconnect();
