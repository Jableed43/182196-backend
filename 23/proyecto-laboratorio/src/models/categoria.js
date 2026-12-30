// =====================================================================
//  src/models/categoria.js
//
//  El recurso más simple de los tres: dos campos y nada que apunte a
//  otra colección. Por eso es el primero que hacemos.
// =====================================================================

import mongoose from "mongoose";

const categoriaSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: [true, "El nombre de la categoría es obligatorio"],
        unique: true,          // no es una validación: es un índice
        trim: true,
        lowercase: true,
        minlength: [3, "El nombre necesita al menos 3 caracteres"]
    },

    activa: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

// Modelo "Categoria"  ->  coleccion "categorias"

export default mongoose.model("Categoria", categoriaSchema);
