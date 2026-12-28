// =====================================================================
//  src/models/categoria.js
//
//  ⚠️ MAQUETA de la clase 20 — no es el integrador (tienda-api).
//
//  Este archivo esta COPIADO TAL CUAL del integrador. No le sacamos ni
//  le agregamos nada: el modelo que ya conocen es el que usamos.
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

export default mongoose.model("Categoria", categoriaSchema);
