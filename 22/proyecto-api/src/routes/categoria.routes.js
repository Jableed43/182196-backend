// =====================================================================
//  src/routes/categoria.routes.js — que URL llama a que funcion
// =====================================================================

import { Router } from "express";
import * as categoriaController from "../controllers/categoria.controller.js";

const router = Router();

router.get("/", categoriaController.listar);
router.get("/:id", categoriaController.obtener);
router.post("/", categoriaController.crear);
router.patch("/:id", categoriaController.actualizar);
router.delete("/:id", categoriaController.eliminar);

export default router;
