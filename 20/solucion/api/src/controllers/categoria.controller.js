// =====================================================================
//  src/controllers/categoria.controller.js — aca SI existe HTTP
// =====================================================================
//  Traduce: req  ->  lo que el service entiende
//           lo que el service devuelve  ->  res
//
//  ⭐ OJO con los try/catch: estan escritos CINCO VECES, uno por funcion.
//     Si, es repetitivo, y es a proposito. Hoy se ve. Mas adelante esto
//     se reemplaza por UN middleware de errores y las cinco copias se
//     borran de una — y recien ahi el middleware tiene sentido.
// =====================================================================

import * as categoriaService from "../services/categoria.service.js";


// GET /api/categorias
export const listar = async (req, res) => {
    try {
        const categorias = await categoriaService.listar();
        res.status(200).json(categorias);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudieron traer las categorias" });
    }
};


// GET /api/categorias/:id
export const obtener = async (req, res) => {
    try {
        const categoria = await categoriaService.obtenerPorId(req.params.id);

        if (!categoria) {
            return res.status(404).json({ error: "No existe esa categoria" });
        }

        res.status(200).json(categoria);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo traer la categoria" });
    }
};


// POST /api/categorias
export const crear = async (req, res) => {
    try {
        const { nombre, activa } = req.body;

        const categoria = await categoriaService.crear({ nombre, activa });

        res.status(201).json(categoria);

    } catch (error) {
        // ⭐ DOS errores distintos, los dos son culpa del que mando el
        //    pedido, los dos son 400 — pero llegan de formas distintas.

        // 1. El modelo tiene minlength: Mongoose valida y tira esto.
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        // 2. El modelo tiene unique: eso NO lo valida Mongoose, lo
        //    rechaza MONGO con el codigo 11000 del indice. Por eso no
        //    entra por el if de arriba.
        if (error.code === 11000) {
            return res.status(400).json({ error: "Ya existe una categoria con ese nombre" });
        }

        console.error(error);
        res.status(500).json({ error: "No se pudo crear la categoria" });
    }
};


// PATCH /api/categorias/:id
export const actualizar = async (req, res) => {
    try {
        const { nombre, activa } = req.body;

        const categoria = await categoriaService.actualizar(req.params.id, { nombre, activa });

        if (!categoria) {
            return res.status(404).json({ error: "No existe esa categoria" });
        }

        res.status(200).json(categoria);

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        if (error.code === 11000) {
            return res.status(400).json({ error: "Ya existe una categoria con ese nombre" });
        }

        console.error(error);
        res.status(500).json({ error: "No se pudo actualizar la categoria" });
    }
};


// DELETE /api/categorias/:id
export const eliminar = async (req, res) => {
    try {
        const categoria = await categoriaService.eliminar(req.params.id);

        if (!categoria) {
            return res.status(404).json({ error: "No existe esa categoria" });
        }

        res.status(200).json({ mensaje: "Categoria eliminada", id: categoria._id });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo eliminar la categoria" });
    }
};

// =====================================================================
//  ⚠️ UN AGUJERO QUE DEJAMOS A PROPOSITO
//
//  Si el :id no tiene forma de ObjectId (por ejemplo /api/categorias/pepe),
//  Mongoose tira un CastError, cae en el catch y contesta 500.
//
//  Deberia ser 400. En el integrador eso lo tapa el middleware
//  validarId. Aca lo dejamos a la vista para tener algo concreto que
//  arreglar el dia que escribamos el middleware de errores.
// =====================================================================
