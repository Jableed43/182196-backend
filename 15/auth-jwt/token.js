// =====================================================================
//  token.js — FIRMAR Y VERIFICAR EL JWT
//
//  Copialo a src/utils/token.js
//
//  Antes:  npm install jsonwebtoken
// =====================================================================

import jwt from "jsonwebtoken";


const SECRETO = process.env.JWT_SECRET;
const DURACION = process.env.JWT_EXPIRES || "24h";

// ⭐ Que falle AL ARRANCAR y no en el primer login.
if (!SECRETO) {
    throw new Error("Falta JWT_SECRET en el .env");
}


export const firmar = (usuario) => {

    // ⚠️ Lo que pongas aca VIAJA Y SE PUEDE LEER. Solo lo minimo.
    const payload = {
        id: usuario._id,
        email: usuario.email,
        rol: usuario.rol
    };

    return jwt.sign(payload, SECRETO, { expiresIn: DURACION });
};


export const verificar = (token) => {
    return jwt.verify(token, SECRETO);      // lanza si esta mal
};


// =====================================================================
//  ⭐⭐ EL PAYLOAD NO ESTA ENCRIPTADO. SE LEE.
//
//  Un JWT son tres partes separadas por puntos:
//
//      eyJhbGciOi...  .  eyJpZCI6ImFiYyI...  .  SflKxwRJSMeKK...
//      └─ header ──┘     └─── payload ────┘     └── firma ───┘
//
//  Las dos primeras son JSON en base64. CUALQUIERA las lee: pegá un
//  token en jwt.io y vas a ver el contenido. Probado:
//
//      jwt.decode(token)   // SIN la clave secreta
//      -> { id: 'abc', email: 'a@b.com', iat: ..., exp: ... }
//
//  🗣️ Entonces, ¿para que sirve? La firma no esconde: GARANTIZA. Sin
//     el secreto nadie puede CAMBIAR el payload sin que la firma deje
//     de coincidir.
//
//  ⚠️ POR ESO: en el payload nunca va la contrasena, ni el hash, ni un
//     dato privado. Va el id, y el resto lo busca el backend.
//
//  💡 `iat` (emitido) y `exp` (vence) los agrega jsonwebtoken solo.
//
//  ---------------------------------------------------------------------
//  ⭐ EL SECRETO ES LA LLAVE DE TODA LA APP
//
//  Con el secreto se puede fabricar un token valido para CUALQUIER
//  usuario, incluido un admin. No es "una contrasena mas": es la
//  contrasena de todas.
//
//      · va en el .env, y el .env en el .gitignore
//      · nunca al front, nunca al repositorio
//      · una cadena larga y al azar, no "secreto123"
//
//  Para generar una:
//
//      node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
//
//  ---------------------------------------------------------------------
//  ⚠️ SIN `expiresIn` EL TOKEN NO VENCE NUNCA
//
//  Probado: un token firmado sin esa opcion verifica para siempre. Si
//  alguien lo roba, lo tiene de por vida y no hay forma de invalidarlo
//  salvo cambiar el secreto (y desloguear a todo el mundo).
//
//  Siempre `expiresIn`. "24h" para practicar, "15m" si hay plata o
//  datos sensibles de por medio.
//
//  ---------------------------------------------------------------------
//  ⭐ LOS DOS ERRORES QUE LANZA `verify`, Y SON DISTINTOS
//
//  Verificado con jsonwebtoken 9.0.3:
//
//      error.name                error.message        que paso
//      ──────────────────────────────────────────────────────────────
//      TokenExpiredError         "jwt expired"        vencio
//      JsonWebTokenError         "invalid signature"  firma que no cierra
//      JsonWebTokenError         "jwt malformed"      no tiene forma de token
//
//  Distinguir el PRIMERO importa: "tu sesion vencio, volvé a entrar" es
//  informacion util. "token invalido" para un token vencido manda al
//  usuario a buscar un problema que no existe.
//
//  (Eso se traduce a HTTP en el middleware, no aca.)
// =====================================================================
