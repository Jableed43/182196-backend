// =====================================================================
//  src/routes/venta.routes.js
//
//  Igual que las otras dos, con una sola rareza: en vez de un PATCH
//  generico hay una ruta con verbo propio, /entregar. Se usa cuando la
//  operacion es UNA cosa concreta y no "cambiame los campos que te mando".
//
//  No hay GET /:id: el front nunca pide una venta sola.
// =====================================================================

import { Router } from "express";
import * as ventaController from "../controllers/venta.controller.js";

const router = Router();

router.get("/", ventaController.listar);
router.post("/", ventaController.crear);
router.patch("/:id/entregar", ventaController.entregar);
router.delete("/:id", ventaController.eliminar);

export default router;
