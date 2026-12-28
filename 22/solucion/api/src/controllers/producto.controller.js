// =====================================================================
//  src/controllers/producto.controller.js
// =====================================================================
//  Compara este archivo con el de categoria: son casi identicos, y esta
//  bien que lo sean — HTTP siempre se traduce igual. Lo unico nuevo es
//  el manejo del error "ReglaDeNegocio" que tira el service.
// =====================================================================

import * as productoService from "../services/producto.service.js";


// GET /api/productos
export const listar = async (req, res) => {
    try {
        const productos = await productoService.listar();
        res.status(200).json(productos);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudieron traer los productos" });
    }
};


// GET /api/productos/:id
export const obtener = async (req, res) => {
    try {
        const producto = await productoService.obtenerPorId(req.params.id);

        if (!producto) {
            return res.status(404).json({ error: "No existe ese producto" });
        }

        res.status(200).json(producto);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo traer el producto" });
    }
};


// POST /api/productos
export const crear = async (req, res) => {
    try {
        const { nombre, precio, categoria } = req.body;

        const producto = await productoService.crear({ nombre, precio, categoria });

        res.status(201).json(producto);

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        // ⭐ Este lo inventamos nosotros en el service. El nombre
        //    "ReglaDeNegocio" no significa nada para Node: significa algo
        //    porque este if lo mira.
        if (error.name === "ReglaDeNegocio") {
            return res.status(400).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "No se pudo crear el producto" });
    }
};


// PATCH /api/productos/:id
export const actualizar = async (req, res) => {
    try {
        const { nombre, precio, categoria } = req.body;

        const producto = await productoService.actualizar(req.params.id, { nombre, precio, categoria });

        if (!producto) {
            return res.status(404).json({ error: "No existe ese producto" });
        }

        res.status(200).json(producto);

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        if (error.name === "ReglaDeNegocio") {
            return res.status(400).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "No se pudo actualizar el producto" });
    }
};


// DELETE /api/productos/:id
export const eliminar = async (req, res) => {
    try {
        const producto = await productoService.eliminar(req.params.id);

        if (!producto) {
            return res.status(404).json({ error: "No existe ese producto" });
        }

        res.status(200).json({ mensaje: "Producto eliminado", id: producto._id });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo eliminar el producto" });
    }
};
