// =====================================================================
//  src/models/producto.js
//
//  Los mismos campos que la tabla `productos` de MySQL (clase 7):
//  codigo, nombre, precio, stock. Más la categoría, que es la
//  referencia.
// =====================================================================

import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({

    codigo: {
        type: String,
        required: [true, "El código es obligatorio"],
        unique: true,          // no es una validación: es un índice
        trim: true,
        uppercase: true
    },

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

    stock: {
        type: Number,
        default: 0,
        min: [0, "El stock no puede ser negativo"]
    },

    // ⭐ LA REFERENCIA. Guarda un _id de categoria, nada más.
    categoria: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Categoria"
    },

    // ⭐ CLASE 13: acá va la URL que devuelve el storage, NO el archivo.
    //    La base guarda un texto; el archivo vive afuera.
    imagen: {
        type: String,
        default: null,
        trim: true
    }

}, { timestamps: true });

export default mongoose.model("Producto", productoSchema);


// =====================================================================
//  ⚠️ `ref: "Categoria"` NO es una FOREIGN KEY
//
//  Es una anotación para que populate() sepa dónde buscar. Mongo te
//  deja guardar tranquilamente un _id de categoría que no existe: no
//  revisa nada.
//
//  En MySQL la base rechazaba la fila con un ERROR 1452. Acá, si eso
//  no se puede guardar, lo tenemos que impedir nosotros — y el lugar
//  es el service.
// =====================================================================
