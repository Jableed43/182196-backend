import {Router} from "express"
import * as authController from "../controllers/auth.controller.js"
import { validarRegistro, validarLogin } from "../validators/auth.validator.js";
import { validar } from "../middlewares/validar.js";
import { proteger } from "../middlewares/proteger.js";

const router = Router()

router.post("/registro", validarRegistro, validar, authController.registrar)
router.post("/login", validarLogin, validar, authController.login)

router.get("/perfil", proteger, authController.perfil);

router.post("/refresh", authController.refresh);
router.post("/logout",  authController.logout);

router.post("/logout-todos", proteger, authController.logoutTodos)
export default router;
