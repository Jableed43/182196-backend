// =====================================================================
//  usuario.modelo.js — LOS CAMBIOS QUE NECESITA TU MODELO
//
//  No lo copies entero: mirá las tres lineas marcadas y sumalas al
//  modelo de usuario que ya tenes.
// =====================================================================

import mongoose from "mongoose";


const usuarioSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: [true, "El nombre es obligatorio"],
        trim: true
    },

    email: {
        type: String,
        required: [true, "El email es obligatorio"],
        unique: true,              // ⭐ el que frena los duplicados (error 11000 -> 409)
        lowercase: true,
        trim: true
    },

    // ⭐ 1) EL CAMPO NUEVO. Guarda el HASH, nunca la contrasena.
    password: {
        type: String,
        required: [true, "La contrasena es obligatoria"],
        select: false              // ⭐ 2) no viene en las consultas (ver abajo)
    },

    // ⭐ 3) Opcional, pero te lo vas a pedir solo: roles.
    rol: {
        type: String,
        enum: ["usuario", "admin"],
        default: "usuario"
    }

}, { timestamps: true });


export default mongoose.model("Usuario", usuarioSchema);


// =====================================================================
//  ⭐⭐ `select: false` — LA LINEA QUE EVITA EL ACCIDENTE
//
//  Con eso, el hash NO viene en ninguna consulta:
//
//      await Usuario.find()                    // sin password
//      await Usuario.findById(id)              // sin password
//      await Usuario.findOne({ email })        // sin password
//
//  Por que importa: en algun momento vas a hacer
//  `res.json(usuario)` y, sin esta linea, estarias publicando el hash
//  de todos tus usuarios en una respuesta HTTP. No es el fin del mundo
//  (un hash de bcrypt no se revierte), pero es informacion que no tiene
//  por que salir, y le regala a un atacante el material para atacarlo
//  offline con calma.
//
//  💡 Es la version "por defecto seguro": te tenes que acordar de
//     pedirlo cuando lo necesitas, en vez de acordarte de esconderlo
//     cada vez.
//
//  ⚠️ Y EL LOGIN LO NECESITA. Por eso en auth.service.js:
//
//      await Usuario.findOne({ email }).select("+password")
//                                        └─ el + lo trae de vuelta
//
//  Si te olvidás ese `+password`, `usuario.password` es `undefined` y
//  `bcrypt.compare` **LANZA**:
//
//      Error: data and hash arguments required
//
//  O sea que el login no responde "contrasena incorrecta": responde
//  **500**, con la contrasena correcta. Verificado.
//
//  💡 Esa es la buena noticia: falla fuerte y el mensaje dice que a
//     `compare` le falto un argumento. Si ves ese error en un login,
//     el `+password` es lo primero que tenes que mirar.
//
//  ---------------------------------------------------------------------
//  ⭐ EL LARGO DEL PASSWORD NO SE VALIDA ACA
//
//  No pongas `minlength: 8` en este campo: lo que se guarda es el hash,
//  que siempre mide 60 caracteres. Validarias el hash, no la contrasena.
//
//  El largo minimo se valida EN LA PUERTA, con express-validator, antes
//  de hashear. Es el ejemplo mas claro de por que las dos validaciones
//  no son la misma: el modelo ya no ve el dato original.
//
//  ---------------------------------------------------------------------
//  ⭐ EL `rol` CON `enum` Y `default`
//
//  `default: "usuario"` es importante: si el rol lo pudiera mandar el
//  cliente en el registro, cualquiera se registra como admin. El rol lo
//  pone el servidor, o lo cambia otro admin. Nunca llega del body.
//
//  ⚠️ Y acordate que el rol viaja en el token. Si le cambias el rol a
//     alguien, su token viejo sigue diciendo el rol anterior hasta que
//     vence. Es la contra de no guardar sesiones en el servidor.
// =====================================================================
