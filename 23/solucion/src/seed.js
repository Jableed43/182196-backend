// =====================================================================
//  src/seed.js — el botón de reset
//
//  Correlo así:   npm run seed
//
//  Son los MISMOS productos de la tabla `productos` de MySQL (clase 7),
//  con los mismos códigos, precios y stock. Lo único nuevo es la
//  categoría, que acá es una referencia.
// =====================================================================

import mongoose from "mongoose";
import { conectarDB } from "./config/db.js";
import Categoria from "./models/categoria.js";
import Producto from "./models/producto.js";
import Usuario from "./models/usuario.js";
import { hashear } from "./utils/hash.js";

await conectarDB();

// Primero los productos: son los que apuntan a las categorías.
await Producto.deleteMany({});
await Categoria.deleteMany({});
await Usuario.deleteMany({});
console.log("🧹 Colecciones vaciadas");

// Sin esto el índice unique puede no estar listo y el duplicado no falla.
await Categoria.syncIndexes();
await Producto.syncIndexes();
await Usuario.syncIndexes();

const [audio, perifericos, monitores, accesorios] = await Categoria.create([
    { nombre: "audio" },
    { nombre: "perifericos" },
    { nombre: "monitores" },
    { nombre: "accesorios" },
    { nombre: "almacenamiento" }        // a propósito: no tiene productos
]);

await Producto.create([
    { codigo: "AUR-001", nombre: "Auriculares Bluetooth", precio: 45999, stock: 15, categoria: audio._id },
    { codigo: "TEC-002", nombre: "Teclado Mecánico",      precio: 78500, stock:  8, categoria: perifericos._id },
    { codigo: "MOU-003", nombre: "Mouse Inalámbrico",     precio: 18900, stock: 32, categoria: perifericos._id },
    { codigo: "MON-004", nombre: 'Monitor 24" Full HD',   precio: 189900, stock: 5, categoria: monitores._id },
    { codigo: "WEB-005", nombre: "Webcam HD 1080p",       precio: 32500, stock:  0, categoria: perifericos._id },
    { codigo: "MOC-006", nombre: "Mochila para Notebook", precio: 27800, stock: 20, categoria: accesorios._id },
    { codigo: "CAR-007", nombre: "Cargador USB-C 65W",    precio: 21400, stock: 40, categoria: accesorios._id },
    { codigo: "PAD-008", nombre: "Pad Mouse XL",          precio:  9800, stock: 60, categoria: accesorios._id }
]);

// ⭐ La contraseña va HASHEADA, igual que en el registro. El modelo la
//    exige desde la clase de autenticación: sin esto el seed revienta.
//    Las tres entran con la misma: Password1
const password = await hashear("Password1");

await Usuario.create([
    { nombre: "Sofia Martinez", email: "sofia.martinez@email.com", password, rol: "admin" },
    { nombre: "Diego Morales",  email: "diego.morales@email.com",  password, rol: "vendedor" },
    { nombre: "Martina Torres", email: "martina.torres@email.com", password }
]);

console.log(`🌱 ${await Categoria.countDocuments()} categorías · ${await Producto.countDocuments()} productos · ${await Usuario.countDocuments()} usuarios`);
console.log("   sin stock         : 1 (WEB-005 Webcam)");
console.log("   categoría vacía   : almacenamiento, 0 productos");
console.log("   perifericos       : 3 productos · accesorios 3 · audio 1 · monitores 1");
console.log("   usuarios          : sofia=admin · diego=vendedor · martina=usuario");
console.log("   contraseña de los tres: Password1");

await mongoose.connection.close();
