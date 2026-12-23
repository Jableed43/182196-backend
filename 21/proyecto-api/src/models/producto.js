// =====================================================================
//  src/models/producto.js
//
//  ⚠️ MAQUETA de la clase 20 — no es el integrador.
//
//  Es el producto del integrador con TRES campos, no seis: afuera
//  quedaron `codigo` y `stock` (no agregan nada nuevo: son un String y
//  un Number mas) e `imagen` (eso es la clase 13, con multer y storage).
//
//  Lo que SI esta es lo unico que importa hoy: la referencia.
// =====================================================================

import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: [true, "El nombre es obligatorio"],
        trim: true,
        minlength: [3, "El nombre necesita al menos 3 caracteres"]
    },

    precio: {
        type: Number,
        required: [true, "El precio es obligatorio"],
        min: [0, "El precio no puede ser negativo"]
    },

    // ⭐ LA REFERENCIA. Guarda un _id de categoria, nada mas.
    categoria: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Categoria"
    }

}, { timestamps: true });

export default mongoose.model("Producto", productoSchema);


// =====================================================================
//  ⚠️ `ref: "Categoria"` NO es una FOREIGN KEY
//
//  Es una anotacion para que populate() sepa donde buscar. Mongo te
//  deja guardar tranquilamente un _id de categoria que no existe: no
//  revisa nada.
//
//  En MySQL la base rechazaba la fila con un ERROR 1452. Aca, si eso
//  no se puede guardar, lo tenemos que impedir nosotros — y el lugar
//  es el service.
// =====================================================================
