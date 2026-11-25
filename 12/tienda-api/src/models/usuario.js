// =====================================================================
//  src/models/usuario.js
//
//  El mismo de siempre. Sin password: eso es la clase de autenticación.
// =====================================================================

import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: [true, "El nombre es obligatorio"],
        trim: true,
        minlength: [3, "El nombre necesita al menos 3 caracteres"]
    },

    email: {
        type: String,
        required: [true, "El email es obligatorio"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Ese email no tiene forma de email"]
    }

}, { timestamps: true });

export default mongoose.model("Usuario", usuarioSchema);
