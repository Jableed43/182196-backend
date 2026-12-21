// =====================================================================
//  src/validators/auth.validator.js
//
//  Las mismas cadenas de la clase pasada, aplicadas al caso que más
//  validación necesita de todo el proyecto.
// =====================================================================

import { body } from "express-validator";


export const validarRegistro = [

    body("nombre")
        .trim()
        .notEmpty().withMessage("El nombre es obligatorio")
        .isLength({ min: 3 }).withMessage("El nombre necesita al menos 3 caracteres"),

    body("email")
        .trim()
        .notEmpty().withMessage("El email es obligatorio")
        .isEmail().withMessage("Ese email no tiene forma de email")
        .toLowerCase(),

    // ⭐ ACA se valida el largo. NO en el modelo.
    body("password")
        .notEmpty().withMessage("La contraseña es obligatoria")
        .isLength({ min: 8 }).withMessage("La contraseña necesita al menos 8 caracteres")
        .matches(/[A-Z]/).withMessage("La contraseña necesita al menos una mayúscula")
        .matches(/[0-9]/).withMessage("La contraseña necesita al menos un número")
];


// =====================================================================
//  CLASE 19 — ESTAS DOS CADENAS VIENEN ESCRITAS.
//
//  Son las mismas cadenas de express-validator de la clase 14. La de
//  `password` es, letra por letra, la del registro de aca arriba: la
//  contraseña nueva tiene que cumplir lo mismo que la primera.
//
//  Lo que SI se escribe hoy es el service.
// =====================================================================

export const validarOlvidePassword = [

    body("email")
        .trim()
        .notEmpty().withMessage("El email es obligatorio")
        .isEmail().withMessage("Ese email no tiene forma de email")
        .toLowerCase()
];


export const validarResetPassword = [

    body("token")
        .trim()
        .notEmpty().withMessage("Falta el token"),

    body("password")
        .notEmpty().withMessage("La contraseña es obligatoria")
        .isLength({ min: 8 }).withMessage("La contraseña necesita al menos 8 caracteres")
        .matches(/[A-Z]/).withMessage("La contraseña necesita al menos una mayúscula")
        .matches(/[0-9]/).withMessage("La contraseña necesita al menos un número")
];


// ⭐ El login valida MENOS a propósito. Ver la nota de abajo.
export const validarLogin = [

    body("email")
        .trim()
        .notEmpty().withMessage("El email es obligatorio")
        .toLowerCase(),

    body("password")
        .notEmpty().withMessage("La contraseña es obligatoria")
];


// =====================================================================
//  ⭐⭐ POR QUE EL LOGIN NO VALIDA EL LARGO NI LA MAYUSCULA
//
//  Parece una inconsistencia y es la decisión correcta. Dos razones:
//
//  1. NO ES TRABAJO DEL LOGIN. El login pregunta "¿estos datos
//     coinciden con algo guardado?". Si no coinciden, la respuesta es
//     la misma sin importar por qué.
//
//  2. ⚠️ FILTRARIA INFORMACION. Si el login contestara "la contraseña
//     necesita 8 caracteres", le estarías diciendo a un atacante cómo
//     son tus contraseñas: ya no prueba las de 5 letras. Y peor: un 400
//     distinto del 401 le confirma que el EMAIL existe.
//
//  🗣️ El login tiene UNA sola respuesta para todo lo que esté mal:
//     401 "Email o contraseña incorrectos".
//
//  💡 Entonces, ¿para qué el `notEmpty`? Para no llamar a bcrypt con
//     `undefined`, que lanza. Es higiene, no una regla de negocio.
//
//  ---------------------------------------------------------------------
//  ⭐ `.toLowerCase()` Y NO `.normalizeEmail()`
//
//  En la clase pasada usamos `normalizeEmail()`, que en Gmail además
//  borra los puntos y lo que venga después de un `+`.
//
//  ⚠️ Acá eso sería un problema si no lo usás en LOS DOS lados: si el
//     registro normaliza y el login no, el usuario se registra como
//     `jperez@gmail.com` y después no puede entrar con
//     `j.perez@gmail.com`. O al revés.
//
//  🗣️ Por eso acá los dos hacen lo mismo, y lo más simple:
//     `.toLowerCase()`. La regla es que el registro y el login tienen
//     que transformar el email IGUAL. Si no, nadie entra.
//
//  ---------------------------------------------------------------------
//  ⭐ Y LA CONTRASEÑA, HOY, SI SE GUARDA
//
//  Al contrario de la clase pasada. Pero se guarda HASHEADA, y el hash
//  lo hace el service, no este archivo. Acá solo se revisa que la
//  contraseña que mandó el usuario sea aceptable antes de hashearla:
//  una vez hasheada ya no se puede mirar.
// =====================================================================
