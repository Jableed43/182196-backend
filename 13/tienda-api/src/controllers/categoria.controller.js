// =====================================================================
//  src/controllers/categoria.controller.js
//
//  LA CAPA DE CONTROLADORES: traduce HTTP.
//
//  ⭐ REGLA: acá NO se importa Mongoose ni ningún modelo.
//     Un controller hace tres cosas y nada más:
//        1. saca los datos del req
//        2. llama al service
//        3. elige el código de estado y arma la respuesta
//
//  Si ves un .find( o un .findById( en este archivo, algo se coló de capa.
// =====================================================================

import * as categoriaService from "../services/categoria.service.js";


// GET /api/categorias
export const listar = async (req, res) => {
    const categorias = await categoriaService.listar();
    res.status(200).json(categorias);
};
// ⚠️ Una lista vacía es 200 con [], NO un 404. La ruta existe y la
//    respuesta es "no hay ninguna".


// GET /api/categorias/:id
export const obtener = async (req, res) => {
    const categoria = await categoriaService.obtenerPorId(req.params.id);

    if (!categoria) {
        return res.status(404).json({ error: "No existe esa categoría" });
    }

    res.status(200).json(categoria);
};

// ⭐ ACÁ ESTÁ LA TRADUCCIÓN:
//    el service devolvió null — un hecho, sin opinión.
//    el controller decide que ese null, en HTTP, se llama 404.
//
// ⚠️ Y el `return` NO es opcional. Sin él la función sigue y trata de
//    responder dos veces: "Cannot set headers after they are sent".


// POST /api/categorias
export const crear = async (req, res) => {
    const categoria = await categoriaService.crear(req.body);
    res.status(201).json(categoria);
};
// 201 porque se CREÓ algo. Y devolvemos el documento para que el
// cliente sepa qué _id le tocó.


// PATCH /api/categorias/:id
export const actualizar = async (req, res) => {
    const categoria = await categoriaService.actualizar(req.params.id, req.body);

    if (!categoria) {
        return res.status(404).json({ error: "No existe esa categoría" });
    }

    res.status(200).json(categoria);
};


// DELETE /api/categorias/:id
export const eliminar = async (req, res) => {
    const categoria = await categoriaService.eliminar(req.params.id);

    if (!categoria) {
        return res.status(404).json({ error: "No existe esa categoría" });
    }

    res.status(204).end();
};
// 204: salió bien y no hay nada que devolver. La respuesta va VACÍA,
// así que es .end() y no .json().


// =====================================================================
//  ✅ MIRÁ EL ARCHIVO ENTERO
//
//  No hay una sola consulta a la base. No se importó Mongoose.
//  Son cinco funciones de tres o cuatro líneas.
//
//  Y los códigos son siempre los mismos:
//     200 leer · 201 crear · 204 borrar · 404 no está
// =====================================================================
