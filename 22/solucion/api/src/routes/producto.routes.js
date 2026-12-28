// =====================================================================
//  src/routes/producto.routes.js
//
//  Identico al de categorias, cambiando el controller. Sin proteger,
//  sin exigirRol, sin validator, sin multer: eso es el integrador.
// =====================================================================

import { Router } from "express";
import * as productoController from "../controllers/producto.controller.js";

const router = Router();

router.get("/", productoController.listar);
router.get("/:id", productoController.obtener);
router.post("/", productoController.crear);
router.patch("/:id", productoController.actualizar);
router.delete("/:id", productoController.eliminar);

export default router;
