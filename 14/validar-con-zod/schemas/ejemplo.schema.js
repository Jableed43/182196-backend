// =====================================================================
//  ejemplo.schema.js — DOS SCHEMAS PARA COPIAR Y CAMBIARLE LOS CAMPOS
//
//  Copia este archivo a src/schemas/ con el nombre de tu recurso
//  (producto.schema.js, turno.schema.js, lo que sea) y reemplaza los
//  campos por los tuyos.
// =====================================================================

import { z } from "zod";


// ---------------------------------------------------------------------
//  1) EL DE CREAR (POST) — todo lo obligatorio es obligatorio
// ---------------------------------------------------------------------

export const crearSchema = z.object({

    // texto con largo minimo, limpiando espacios
    nombre: z.string()
        .trim()
        .min(3, "El nombre necesita al menos 3 caracteres"),

    // texto que ademas se guarda en mayusculas
    codigo: z.string()
        .trim()
        .min(3, "El codigo necesita al menos 3 caracteres")
        .toUpperCase(),

    // email (en Zod 4 va SUELTO, no z.string().email())
    email: z.email("Ese email no tiene forma de email")
        .trim()
        .toLowerCase(),

    // numero que llega como TEXTO desde un formulario
    precio: z.coerce
        .number("El precio tiene que ser un numero")
        .min(0, "El precio no puede ser negativo"),

    // entero opcional con valor por defecto
    stock: z.coerce
        .number()
        .int("El stock tiene que ser un entero")
        .min(0, "El stock no puede ser negativo")
        .default(0),

    // uno de una lista cerrada
    estado: z.enum(["activo", "pausado"], "El estado tiene que ser activo o pausado")
        .default("activo"),

    // id de Mongo: 24 caracteres hexadecimales
    categoria: z.string()
        .regex(/^[0-9a-fA-F]{24}$/, "La categoria tiene que ser un id valido")
        .optional(),

    // password con varias reglas encadenadas
    password: z.string()
        .min(8, "La contrasena necesita al menos 8 caracteres")
        .regex(/[A-Z]/, "La contrasena necesita al menos una mayuscula")
        .regex(/[0-9]/, "La contrasena necesita al menos un numero"),

    repetirPassword: z.string()

})
// Las reglas que miran DOS campos van afuera, sobre el objeto entero.
.refine((datos) => datos.password === datos.repetirPassword, {
    message: "Las contrasenas no coinciden",
    path: ["repetirPassword"]        // para que el error apunte a ESE campo
});


// ---------------------------------------------------------------------
//  2) EL DE ACTUALIZAR (PATCH) — lo mismo, pero todo opcional
// ---------------------------------------------------------------------
//
//  No lo escribas de nuevo: `.partial()` hace opcionales todos los
//  campos de una sola vez.
//
//  ⚠️ `.partial()` NO funciona despues de un `.refine()`. Tira:
//
//         .partial() cannot be used on object schemas containing refinements
//
//     Si tu schema tiene refine, separa el z.object en una constante:
//
//         const campos = z.object({ ... });
//         export const crearSchema     = campos.refine(...);
//         export const actualizarSchema = campos.partial();
//
//  Y el `.min(1)` de abajo es para que un PATCH con el body vacio no
//  pase como valido (si no, "no mandaste nada" seria un cambio legal).

const campos = z.object({
    nombre: z.string().trim().min(3, "El nombre necesita al menos 3 caracteres"),
    precio: z.coerce.number().min(0, "El precio no puede ser negativo")
});

export const actualizarSchema = campos
    .partial()
    .refine((datos) => Object.keys(datos).length > 0, {
        message: "Mandá al menos un campo para actualizar"
    });


// =====================================================================
//  ⭐ LA TABLA QUE TE VA A SERVIR MAS QUE TODO LO DEMAS
//
//    quiero...                        se escribe...
//    ─────────────────────────────────────────────────────────────────
//    texto                            z.string()
//    sacar espacios                   .trim()
//    largo minimo / maximo            .min(3, "...") / .max(50, "...")
//    que no este vacio                .min(1, "...")
//    email                            z.email("...")
//    url                              z.url("...")
//    numero                           z.number()
//    numero que llega como texto      z.coerce.number()
//    entero                           .int("...")
//    mayor o igual a 0                .min(0, "...")
//    booleano                         z.boolean()
//    fecha                            z.coerce.date()
//    una lista cerrada                z.enum(["a", "b"])
//    un patron                        .regex(/.../, "...")
//    que pueda no venir               .optional()
//    valor si no viene                .default(0)
//    una lista de cosas               z.array(z.string())
//    un objeto adentro                z.object({ ... })
//    una regla mia                    .refine((v) => ..., "...")
//    comparar DOS campos              .refine(...) sobre el z.object
//
//  ---------------------------------------------------------------------
//  ⚠️ LAS CUATRO COSAS QUE SORPRENDEN
//
//  1. EL EMAIL VA SUELTO.  En Zod 3 era z.string().email(); en Zod 4 es
//     z.email(). La vieja TODAVIA funciona (esta deprecada, no borrada),
//     asi que los ejemplos de internet te van a andar — pero la forma
//     nueva es la de arriba. Probado en zod 4.6.7.
//
//  2. TODO LO DE UN FORM LLEGA COMO TEXTO.  En un multipart (y en un
//     form-urlencoded) `precio` llega como "1000", no 1000. z.number()
//     lo rechaza. Para eso es z.coerce.number().
//
//  3. UN CAMPO DE MAS NO ES ERROR.  Si mandan { rol: "admin" } y no esta
//     en el schema, Zod lo DESCARTA en silencio y no lo devuelve en
//     `data`. Eso ya es una proteccion. Si quieres que sea un error,
//     cerra el objeto con `.strict()`.
//
//  4. EL ORDEN DE LA CADENA IMPORTA.  `.trim().min(3)` y `.min(3).trim()`
//     no son lo mismo: en el segundo, "   " pasa la validacion.
// =====================================================================
