// =====================================================================
//  usuario.modelo.js — EL CAMPO QUE FALTA
//
//  No lo copies entero: sumale a tu modelo el campo marcado.
// =====================================================================

import mongoose from "mongoose";


const usuarioSchema = new mongoose.Schema({

    nombre: { type: String, required: true, trim: true },

    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    password: { type: String, required: true, select: false },

    rol: { type: String, enum: ["usuario", "admin"], default: "usuario" },

    // ⭐ CLASE 16: las sesiones abiertas de este usuario.
    //
    //    Un elemento por dispositivo logueado. Borrar uno = cerrar esa
    //    sesion. Vaciar el array = cerrar todas.
    refreshTokens: {
        type: [String],
        default: [],
        select: false          // ⭐ igual que el password: no sale en las consultas
    }

}, { timestamps: true });


export default mongoose.model("Usuario", usuarioSchema);


// =====================================================================
//  ⚠️⚠️ `select: false` ACA TE VA A MORDER IGUAL QUE CON EL PASSWORD
//
//  Si el campo esta escondido, `usuario.refreshTokens` llega
//  **undefined**, y entonces:
//
//      usuario.refreshTokens.push(refresh)
//      -> TypeError: Cannot read properties of undefined (reading 'push')
//
//  ⚠️⚠️ Y LA ASIMETRIA QUE CONFUNDE: EL REGISTRO ANDA, EL LOGIN NO.
//
//      Usuario.create(...)    aplica los `default` -> refreshTokens es
//                             [] -> anda
//      Usuario.findOne(...)   respeta el select: false -> llega
//                             undefined -> **500**
//
//  Verificado. Entonces te registras sin problema, y el login del
//  mismo usuario revienta un segundo despues. Es el mismo error de la
//  clase pasada con otra cara.
//
//  💡 Dos formas de arreglarlo, y las dos valen:
//
//     a) pedirlo cuando lo necesitas:
//
//            Usuario.findOne({ email }).select("+password +refreshTokens")
//            Usuario.findById(id).select("+refreshTokens")
//
//     b) no esconderlo (sacar el `select: false`). Un refresh token en
//        una respuesta no es tan grave como un hash de contrasena...
//        pero es una sesion valida. Mejor (a).
//
//  🗣️ Vale mostrar el 500 en vivo: es la mejor forma de que entiendan
//     que `select: false` tiene un costo y hay que acordarse.
//
//  ---------------------------------------------------------------------
//  ⭐ POR QUE UN ARRAY Y NO UN SOLO CAMPO
//
//  Porque la gente se loguea en el celular y en la compu. Con un solo
//  campo, entrar en el celu te saca de la compu.
//
//  Un elemento por sesion = cada dispositivo tiene la suya, y se pueden
//  cerrar de a una.
//
//  ---------------------------------------------------------------------
//  ⚠️ EN PRODUCCION ESTO NO VIVE EN EL USUARIO
//
//  El array crece y nadie lo limpia. Lo normal es una coleccion
//  `sesiones` aparte, con un indice TTL de Mongo que borra solo los
//  documentos vencidos:
//
//      sesionSchema.index({ expiraEn: 1 }, { expireAfterSeconds: 0 })
//
//  Para la clase, el array alcanza y se entiende mejor.
// =====================================================================
