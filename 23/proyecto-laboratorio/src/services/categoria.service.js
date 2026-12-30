// =====================================================================
//  src/services/categoria.service.js
//
//  LA CAPA DE SERVICIOS: resuelve el problema.
//
//  ⭐ REGLA: acá NO existe HTTP. No hay req, no hay res, no hay status.
//     Entran datos y salen datos, como cualquier función.
//
//  La prueba: si mañana esto fuera un comando de terminal en vez de una
//  API, este archivo no cambiaría una línea.
// =====================================================================

import Categoria from "../models/categoria.js";


export const listar = async () => {
    return await Categoria.find().sort({ nombre: 1 });
};
// Devuelve SIEMPRE un array. Si no hay nada, uno vacío.


export const obtenerPorId = async (id) => {
    return await Categoria.findById(id);
};
// Devuelve el documento, o null si no está.
//
// 🗣️ Fijate que NO decide que ese null sea un 404. Eso es una decisión
//    de HTTP, y acá no sabemos qué es HTTP. El service informa el hecho;
//    el controller decide cómo se traduce.


export const crear = async (datos) => {
    return await Categoria.create(datos);
};


export const actualizar = async (id, datos) => {
    return await Categoria.findByIdAndUpdate(
        id,
        datos,
        { returnDocument: "after", runValidators: true }
    );
};

// ⭐ Las dos opciones van SIEMPRE juntas, y las dos las vieron la clase pasada:
//
//    returnDocument: "after"  devolveme el documento DESPUÉS del cambio.
//                             Sin esto te devuelve la foto vieja y parece
//                             que no se guardó nada.
//
//    runValidators: true      respetá las reglas del schema también acá.
//                             Sin esto los updates se saltean TODAS las
//                             validaciones, sin avisar.


export const eliminar = async (id) => {
    return await Categoria.findByIdAndDelete(id);
};
// Devuelve el documento borrado, o null si ese id no existía.
