// =====================================================================
//  src/routes/categoria.routes.js
//
//  LA CAPA DE RUTAS: el índice del recurso.
//
//  ⭐ REGLA: acá NO hay lógica. Ni un if, ni un await, ni un res.
//     Solo: qué método + qué URL  ->  qué función.
//
//  Es un archivo para LEER, no para pensar: de un vistazo sabés qué
//  endpoints tiene este recurso.
// =====================================================================

import { Router } from "express";
import * as categoriaController from "../controllers/categoria.controller.js";
import { validarId } from "../middlewares/validar-id.js";
import { limitadorCreacion } from "../middlewares/limitador.js";

const router = Router();


//        método    ruta       qué hace
//        ──────────────────────────────────────────────
router.get(    "/",     categoriaController.listar);
router.get(    "/:id", validarId, categoriaController.obtener);
router.post(   "/",  limitadorCreacion,   categoriaController.crear);
router.patch(  "/:id", validarId, categoriaController.actualizar);
router.delete( "/:id", validarId, categoriaController.eliminar);


export default router;


// =====================================================================
//  ⚠️ LAS RUTAS ACÁ SON RELATIVAS
//
//  Dice "/" y "/:id", no "/api/categorias". El prefijo se decide una
//  sola vez, cuando se enchufa el router en index.js:
//
//      app.use("/api/categorias", categoriaRoutes);
//
//  Si lo escribís en los dos lados, la URL final queda duplicada
//  (/api/categorias/api/categorias) y da 404. Es el error más común
//  del día.
//
//  ⚠️ Y la función va SIN paréntesis:
//
//      categoriaController.listar      ✅ le damos la función
//      categoriaController.listar()    ❌ la ejecutamos ahora y le
//                                         pasamos el resultado
// =====================================================================
