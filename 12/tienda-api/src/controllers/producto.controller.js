// =====================================================================
//  src/controllers/producto.controller.js
//
//  Misma regla: ni Mongoose ni ningún modelo acá.
//
//  Compará este archivo con el de categoría: son casi idénticos. Y está
//  bien que lo sean — HTTP siempre se traduce igual. Lo que cambia de
//  verdad entre un recurso y otro está en los services.
// =====================================================================

import * as productoService from "../services/producto.service.js";


// GET /api/productos         ·  acepta ?categoria= y ?buscar=
export const listar = async (req, res) => {
    const productos = await productoService.listar(req.query);
    res.status(200).json(productos);
};
// 🗣️ Le pasamos req.query ENTERO: el service se queda con lo que
//    entiende. El controller no decide qué filtros existen — eso es
//    negocio.


// GET /api/productos/sin-stock
export const sinStock = async (req, res) => {
    const productos = await productoService.sinStock();
    res.status(200).json(productos);
};


// GET /api/productos/:id
export const obtener = async (req, res) => {
    const producto = await productoService.obtenerPorId(req.params.id);

    if (!producto) {
        return res.status(404).json({ error: "No existe ese producto" });
    }

    res.status(200).json(producto);
};


// POST /api/productos
export const crear = async (req, res) => {
    const producto = await productoService.crear(req.body, req.file);
    res.status(201).json(producto);
};


// PATCH /api/productos/:id
export const actualizar = async (req, res) => {
    const producto = await productoService.actualizar(req.params.id, req.body, req.file);

    if (!producto) {
        return res.status(404).json({ error: "No existe ese producto" });
    }

    res.status(200).json(producto);
};


// DELETE /api/productos/:id
export const eliminar = async (req, res) => {
    const producto = await productoService.eliminar(req.params.id);

    if (!producto) {
        return res.status(404).json({ error: "No existe ese producto" });
    }

    res.status(204).end();
};
