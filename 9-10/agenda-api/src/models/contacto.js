// =====================================================================
//  src/models/contacto.js
// =====================================================================

import mongoose from "mongoose";

const contactoSchema = new mongoose.Schema({

    nombre: {
        type:      String,
        required:  [true, "El nombre es obligatorio"],
        trim:      true,
        minlength: [3, "El nombre necesita al menos 3 caracteres"]
    },

    email: {
        type:      String,
        required:  [true, "El email es obligatorio"],
        unique:    true,
        lowercase: true,
        trim:      true,
        match:     [/^\S+@\S+\.\S+$/, "Ese email no tiene forma de email"]
    },

    telefono: {
        type:    String,
        default: "",
        trim:    true
    },

    ciudad: {
        type:    String,
        enum:    ["rosario", "cordoba", "mendoza"],
        default: "rosario"
    },

    edad: {
        type: Number,
        min:  [18, "Tiene que ser mayor de edad"],
        max:  [120, "Esa edad no es posible"]
    },

    activo: {
        type:    Boolean,
        default: true
    },

    // Referencia al grupo al que pertenece
    grupo: {
        type: mongoose.Schema.Types.ObjectId,
        ref:  "Grupo"
    },

    creado: {
        type:    Date,
        default: Date.now       // sin paréntesis: es la función, no el valor
    }
});

// Modelo "Contacto"  →  colección "contactos"
export default mongoose.model("Contacto", contactoSchema);
