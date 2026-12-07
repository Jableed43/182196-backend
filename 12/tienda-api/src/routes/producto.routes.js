// =====================================================================
//  src/routes/producto.routes.js
// =====================================================================

import { Router } from "express";
import * as productoController from "../controllers/producto.controller.js";
import { validarId } from "../middlewares/validar-id.js";
import { subida } from "../middlewares/subir-imagen.js";
import { validarActualizarProducto, validarCrearProducto } from "../validators/producto.validator.js";
import { validar } from "../middlewares/validar.js";

const router = Router();

// ⚠️ ESTA VA PRIMERO. Ver la nota de abajo.
router.get("/sin-stock", productoController.sinStock);

router.get("/", productoController.listar);
router.get("/:id", validarId, productoController.obtener);
router.post("/", subida.single("imagen"), validarCrearProducto, validar, productoController.crear);
router.patch("/:id", validarId, subida.single("imagen"), validarActualizarProducto, validar, productoController.actualizar);
router.delete("/:id", validarId, productoController.eliminar);

export default router;

// =====================================================================
//  ⭐ EL ORDEN IMPORTA — y acá se ve
//
//  Express prueba las rutas de arriba hacia abajo y se queda con la
//  PRIMERA que coincide.
//
//  "/:id" coincide con CUALQUIER cosa de un tramo... incluido
//  "sin-stock". Si estuviera arriba, una petición a
//  /api/productos/sin-stock entraría por obtener() con
//  id = "sin-stock", Mongoose no lo podría convertir a ObjectId y
//  tendrías un error que habla de un id y no dice nada de rutas.
//
//  ✅ LA REGLA: las rutas FIJAS van antes que las que llevan :parametro.
//
//  Probalo en clase: movela abajo y pedí /api/productos/sin-stock.
// =====================================================================
