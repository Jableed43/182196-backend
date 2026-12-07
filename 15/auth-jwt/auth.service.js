// =====================================================================
//  auth.service.js — REGISTRO Y LOGIN
//
//  Copialo a src/services/auth.service.js y ajustá el import del modelo.
//
//  Misma regla que tus otros services: aca NO existe HTTP. No hay `res`,
//  no hay status. Las reglas rotas se lanzan como error y el manejador
//  las traduce.
// =====================================================================

import Usuario from "../models/usuario.js";
import { hashear, comparar } from "../utils/hash.js";
import { firmar } from "../utils/token.js";


export const registrar = async ({ nombre, email, password }) => {

    // El hash reemplaza al password ANTES de tocar la base.
    const usuario = await Usuario.create({
        nombre,
        email,
        password: await hashear(password)
    });

    // ⭐ Nunca devolver el hash. Ni el hash.
    return {
        usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email },
        token: firmar(usuario)
    };
};


export const login = async ({ email, password }) => {

    // ⭐ `.select("+password")` porque el modelo lo esconde por defecto.
    const usuario = await Usuario.findOne({ email }).select("+password");

    const coincide = usuario && await comparar(password, usuario.password);

    if (!coincide) {
        const error = new Error("Email o contrasena incorrectos");
        error.name = "ReglaDeNegocio";          // -> 400 en tu manejador
        error.status = 401;                      // -> 401 si tu manejador lo mira
        throw error;
    }

    return {
        usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email },
        token: firmar(usuario)
    };
};


// =====================================================================
//  ⭐⭐ "EMAIL O CONTRASENA INCORRECTOS" — LAS DOS COSAS EN UN MENSAJE
//
//  Fijate que el mensaje es el MISMO si el email no existe y si la
//  contrasena esta mal. Eso no es pereza: es a proposito.
//
//  Si dijeras "ese email no existe", cualquiera puede probar mails
//  contra tu API y armar la lista de quienes TIENEN cuenta. Eso se llama
//  **enumeracion de usuarios**, y es el primer paso de un ataque: ya no
//  adivinan dos cosas, adivinan una.
//
//  🗣️ Lo mismo con el registro: "ese email ya esta registrado" tambien
//     filtra. Es un mal menor (el usuario necesita saberlo), pero si la
//     app es sensible, se manda un mail en vez de decirlo en la
//     respuesta.
//
//  ---------------------------------------------------------------------
//  ⭐ `usuario && await comparar(...)` — POR QUE EN UNA SOLA LINEA
//
//  Si el usuario no existe, el `&&` corta y nunca llama a `comparar`.
//  Parece una optimizacion y es casi lo contrario: si hicieras
//
//      if (!usuario) return ...        // responde en 1 ms
//      if (!await comparar(...))       // responde en 42 ms
//
//  los dos casos tardan DISTINTO, y midiendo el tiempo de respuesta se
//  puede deducir si un email existe. Se llama **timing attack**.
//
//  💡 Para una API de clase no es critico, pero es la razon por la que
//     las librerias serias hashean igual aunque el usuario no exista.
//     Vale saber que el tiempo tambien filtra informacion.
//
//  ---------------------------------------------------------------------
//  ⭐ EL REGISTRO DEVUELVE TOKEN
//
//  Asi el que se registra queda logueado y no tiene que escribir la
//  contrasena otra vez. Es una decision de producto, no una regla: si
//  preferis que confirme el mail primero, no devolvas token.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL EMAIL DUPLICADO NO LO VALIDA ESTE CODIGO
//
//  Lo frena el indice `unique` del modelo, y llega como error `11000`
//  -> **409** en tu manejador. No lo chequees con un `findOne` antes:
//  entre tu consulta y tu `create` pueden entrar dos registros iguales.
//  El indice es el unico que no se puede saltear.
// =====================================================================
