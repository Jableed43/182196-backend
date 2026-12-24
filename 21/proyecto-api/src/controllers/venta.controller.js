// =====================================================================
//  src/controllers/venta.controller.js
// =====================================================================
//  ⭐ ESTE ARCHIVO NO TIENE NADA DE FIRESTORE. Ni un import, ni una
//     mencion. Es el mismo controller de productos con otro nombre.
//
//  Ese es el punto de tener services: el controller traduce HTTP y no se
//  entera de donde salen los datos. Cambiamos la base de datos entera y
//  esta capa no cambio nada.
// =====================================================================

import * as ventaService from "../services/venta.service.js";


// GET /api/ventas                   -> todas, de la mas nueva a la mas vieja
// GET /api/ventas?pendientes=true   -> solo las no entregadas
export const listar = async (req, res) => {
    try {
        const soloPendientes = req.query.pendientes === "true";

        const ventas = await ventaService.listar(soloPendientes);

        res.status(200).json(ventas);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudieron traer las ventas" });
    }
};


// POST /api/ventas
export const crear = async (req, res) => {
    try {
        const { productoId, cantidad } = req.body;

        // ⚠️ Firestore no valida NADA. No hay schema, no hay required,
        //    no hay min. Si no validamos aca, se guarda cualquier cosa.
        if (!productoId || !cantidad || Number(cantidad) < 1) {
            return res.status(400).json({ error: "Elegi un producto y una cantidad de 1 o mas" });
        }

        const venta = await ventaService.crear({ productoId, cantidad });

        res.status(201).json(venta);

    } catch (error) {
        if (error.name === "ReglaDeNegocio") {
            return res.status(400).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "No se pudo registrar la venta" });
    }
};


// PATCH /api/ventas/:id/entregar
export const entregar = async (req, res) => {
    try {
        const venta = await ventaService.marcarEntregada(req.params.id);
        console.log(req.params.id)

        if (!venta) {
            return res.status(404).json({ error: "No existe esa venta" });
        }

        res.status(200).json(venta);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo marcar la venta" });
    }
};


// DELETE /api/ventas/:id
export const eliminar = async (req, res) => {
    try {
        const venta = await ventaService.eliminar(req.params.id);

        if (!venta) {
            return res.status(404).json({ error: "No existe esa venta" });
        }

        res.status(200).json({ mensaje: "Venta eliminada", id: venta.id });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "No se pudo eliminar la venta" });
    }
};
