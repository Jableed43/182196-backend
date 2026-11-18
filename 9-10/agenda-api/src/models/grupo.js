// =====================================================================
//  src/models/grupo.js
//
//  Un archivo por modelo. Es la convención en cualquier proyecto real.
// =====================================================================

import mongoose from "mongoose";

const grupoSchema = new mongoose.Schema({

    nombre: {
        type:      String,
        required:  [true, "El nombre del grupo es obligatorio"],
        unique:    true,
        trim:      true,
        lowercase: true
    },

    color: {
        type:    String,
        default: "gris"
    }
});

// Modelo "Grupo"  →  colección "grupos"
export default mongoose.model("Grupo", grupoSchema);
