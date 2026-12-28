// =====================================================================
//  src/services/categoria.service.js — aca NO existe HTTP
// =====================================================================
//  Ni req, ni res, ni codigos de estado. Solo Mongoose.
//  Si esto fuera un script de consola en vez de una API, este archivo
//  no cambiaria ni una linea. Esa es la prueba de que la capa esta
//  bien partida.
// =====================================================================

import Categoria from "../models/categoria.js";

export const listar = async () => {
    return await Categoria.find().sort({ nombre: 1 });
};

export const obtenerPorId = async (id) => {
    return await Categoria.findById(id);
};

export const crear = async (datos) => {
    return await Categoria.create(datos);
};

export const actualizar = async (id, datos) => {
    return await Categoria.findByIdAndUpdate(id, datos, {
        new: true,            // devuelve el documento YA modificado, no el viejo
        runValidators: true,  // sin esto, el minlength del modelo no se aplica
    });
};

export const eliminar = async (id) => {
    return await Categoria.findByIdAndDelete(id);
};

// =====================================================================
//  🗣️ Los cinco devuelven null cuando no encuentran nada. Ninguno tira
//     un 404: el 404 es HTTP, y HTTP vive en el controller.
// =====================================================================
