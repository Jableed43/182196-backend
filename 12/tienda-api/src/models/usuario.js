// =====================================================================
//  src/models/usuario.js
//
//  El mismo de siempre. Sin password: eso es la clase de autenticación.
// =====================================================================

import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      minlength: [3, "El nombre necesita al menos 3 caracteres"],
    },

    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Ese email no tiene forma de email"],
    },

    password: {
      type: String,
      required: [true, "La contrasena es obligatoria"],
      select: false, // omite la contraseña al hacer un find()
    },

    rol: {
      type: String,
      enum: ["usuario", "admin", "vendedor"],
      default: "usuario",
    },

    refreshTokens: {
      type: [String],
      default: [],
      select: false
    }
  },
  { timestamps: true },
);

export default mongoose.model("Usuario", usuarioSchema);
