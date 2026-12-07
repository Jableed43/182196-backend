import { body } from "express-validator"

export const validarRegistro = [
    body("nombre")
        .trim()
        .notEmpty().withMessage("El nombre es obligatorio")
        .isLength({ min: 3 }).withMessage("El nombre necesita al menos tres caracteres"),

    body("email")
        .trim()
        .notEmpty().withMessage("El email es obligatorio")
        .isEmail().withMessage("Ese email no tiene forma de email")
        .normalizeEmail(),

    body("password")
        .notEmpty().withMessage("La contraseña es obligatoria")
        .isLength({ min: 8 }).withMessage("La contraseña necesita al menos 8 caracteres")
        .matches(/[A-Z]/).withMessage("La contraseña necesita al menos una mayuscula")
        .matches(/[0-9]/).withMessage("La contraseña necesita al menos un número"),
    
    body("repeatPassword")
        .custom((valor, { req }) => valor === req.body.password)
        .withMessage("Las contraseñas no coinciden")

]