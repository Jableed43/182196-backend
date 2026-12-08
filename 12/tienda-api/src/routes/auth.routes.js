import {Router} from "express"
import * as authController from "../controllers/auth.controller.js"
import { validarRegistro, validarLogin } from "../validators/auth.validator.js";
import { validar } from "../middlewares/validar.js";

const router = Router()

router.post("/registro", validarRegistro, validar, authController.registrar)
router.post("/login", validarLogin, validar, authController.login)

export default router;
