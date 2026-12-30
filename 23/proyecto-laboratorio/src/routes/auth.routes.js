import {Router} from "express"
import * as authController from "../controllers/auth.controller.js"
import {
  validarRegistro,
  validarLogin,
  validarOlvidePassword,
  validarResetPassword,
} from "../validators/auth.validator.js";
import { validar } from "../middlewares/validar.js";
import { proteger } from "../middlewares/proteger.js";

const router = Router()

router.post("/registro", validarRegistro, validar, authController.registrar)
// 🕳️ HUECO 3 — el login sin validar. Dejaba pasar cualquier cosa en "email".
router.post("/login", authController.login)

// ⭐ CLASE 19 — las dos rutas van SIN proteger: el que olvido la
//    contraseña justamente no puede loguearse. Lo que hace de llave es
//    el token del link, no el access token.
router.post("/olvide-password", validarOlvidePassword, validar, authController.pedirReset);
router.post("/reset-password", validarResetPassword, validar, authController.resetearPassword);

router.get("/perfil", proteger, authController.perfil);

router.post("/refresh", authController.refresh);
router.post("/logout",  authController.logout);

router.post("/logout-todos", proteger, authController.logoutTodos)
export default router;
