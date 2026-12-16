// =====================================================================
//  reset-en-el-back.js — las piezas del backend, para copiar y pegar
//
//  Esto NO es un archivo que se usa tal cual: son los cuatro pedazos que
//  van en cuatro archivos distintos de tu proyecto. Están juntos acá para
//  que los veas en orden.
// =====================================================================

// ─────────────────────────────────────────────────────────────────────
//  1 · src/models/usuario.js — los dos campos nuevos
// ─────────────────────────────────────────────────────────────────────
//
//  Van adentro del schema, al lado de `password`.
//
//      resetToken: {
//          type: String,
//          select: false,
//      },
//
//      resetTokenExpira: {
//          type: Date,
//          select: false,
//      },
//
//  ⭐ Van juntos SIEMPRE. Un token sin fecha de vencimiento sirve para
//     siempre, y éste da permiso para cambiar la contraseña.


// ─────────────────────────────────────────────────────────────────────
//  2 · src/services/auth.service.js — arriba del archivo
// ─────────────────────────────────────────────────────────────────────

import crypto from "node:crypto";
import { enviarMailDeReset } from "../utils/mailer.js";

// El token se guarda HASHEADO. La base es una copia del token: si alguien
// la lee, puede cambiarle la contraseña a cualquiera.
//
// Con SHA-256 y no bcrypt: bcrypt es lento a propósito porque las
// contraseñas humanas son adivinables. Esto son 32 bytes aleatorios.
const hashearToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");


// ─────────────────────────────────────────────────────────────────────
//  3 · src/services/auth.service.js — pedir el reset
// ─────────────────────────────────────────────────────────────────────

export const pedirReset = async (email) => {
    const usuario = await Usuario.findOne({ email });

    // ⭐ Si no existe, NO avisamos: salimos como si todo hubiera ido bien.
    //    Si el mensaje cambiara, este formulario se convierte en una
    //    forma de averiguar quién tiene cuenta.
    if (usuario) {
        const token = crypto.randomBytes(32).toString("hex");

        usuario.resetToken = hashearToken(token);
        usuario.resetTokenExpira = new Date(Date.now() + 15 * 60 * 1000);
        await usuario.save();

        // ⚠️ El mail es un efecto, no el resultado. Si el correo falla,
        //    el endpoint igual tiene que responder 200.
        try {
            await enviarMailDeReset(usuario.email, token);
        } catch (error) {
            console.error("No se pudo mandar el mail de reset:", error.message);
        }
    }

    return { mensaje: "Si el email existe, te llega un link para cambiarla." };
};


// ─────────────────────────────────────────────────────────────────────
//  4 · src/services/auth.service.js — cambiar la contraseña
// ─────────────────────────────────────────────────────────────────────

export const resetearPassword = async ({ token, password }) => {
    const invalido = () => {
        const error = new Error("El link no sirve o ya venció");
        error.name = "ReglaDeNegocio";
        error.status = 400;
        return error;
    };

    if (!token) throw invalido();

    // ⭐ Las dos condiciones en la MISMA consulta: el token correcto y
    //    todavía vigente. El $gt es de la clase 8.
    const usuario = await Usuario.findOne({
        resetToken: hashearToken(token),
        resetTokenExpira: { $gt: new Date() },
    }).select("+resetToken +resetTokenExpira +refreshTokens");
    //        └── ⚠️ sin esto los campos llegan undefined

    if (!usuario) throw invalido();

    usuario.password = await hashear(password);

    // ⭐ Un solo uso: lo quemamos acá mismo.
    usuario.resetToken = undefined;
    usuario.resetTokenExpira = undefined;

    // ⭐ Y cerramos las sesiones abiertas. Si alguien te robó la cuenta,
    //    cambiar la contraseña no sirve si su token sigue vivo.
    usuario.refreshTokens = [];

    await usuario.save();

    return { mensaje: "Contraseña actualizada. Ya podés iniciar sesión." };
};


// ─────────────────────────────────────────────────────────────────────
//  5 · src/controllers/auth.controller.js
// ─────────────────────────────────────────────────────────────────────

export const olvidePassword = async (req, res, next) => {
    try {
        res.json(await authService.pedirReset(req.body.email));
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        res.json(await authService.resetearPassword(req.body));
    } catch (error) {
        next(error);
    }
};


// ─────────────────────────────────────────────────────────────────────
//  6 · src/routes/auth.routes.js
// ─────────────────────────────────────────────────────────────────────
//
//  Las DOS son públicas: el que las usa es justamente alguien que no
//  puede loguearse.
//
//      router.post("/olvide-password",
//          validarOlvidePassword, validar, authController.olvidePassword)
//
//      router.post("/reset-password",
//          validarResetPassword, validar, authController.resetPassword)


// =====================================================================
//  ⭐ EL ORDEN EN QUE CONVIENE ESCRIBIRLO
//
//    1. el mailer (sin SMTP, imprime en consola) → probalo solo
//    2. los dos campos del modelo
//    3. pedirReset → probá con Postman y mirá la consola
//    4. resetearPassword → probá con el token que te dio el paso 3
//    5. recién ahí el front
//
//  Así cada paso se verifica sin depender del siguiente. Si armás todo
//  junto y no anda, no sabés cuál de las cinco cosas está mal.
// =====================================================================
