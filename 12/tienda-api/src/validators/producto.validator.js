import { body } from "express-validator";

// codigo
// nombre
// precio
// stock
// categoria
// imagen

export const validarCrearProducto = [
    body("codigo")
        .trim()
        .notEmpty().withMessage("El código es obligatorio")
        .isLength({ min: 3 }).withMessage("El codigo necesita al menos 3 caracteres")
        .toUpperCase(),

    body("nombre")
        .trim()
        .notEmpty().withMessage("El nombre es obligatorio")
        .isLength({ min: 3 }).withMessage("El nombre necesita al menos 3 caracteres"),

    body("precio")
        .notEmpty().withMessage("El precio es obligatorio")
        .isFloat({ min: 0 }).withMessage("El precio tiene que ser un numero mayor o igual a 0")
        .toFloat(),
    
    body("stock")
        .optional()
        .isInt({ min: 0 }).withMessage("El stock tiene que ser un entero mayor o igual a 0")
        .toInt(),

    body("categoria")
        .optional()
        .isMongoId().withMessage("La categoria tiene que ser un id válido"),

    body("imagen")
        .optional()
        .trim()
]


export const validarActualizarProducto = [
    body("codigo")
        .optional()
        .trim()
        .isLength({ min: 3 }).withMessage("El codigo necesita al menos 3 caracteres")
        .toUpperCase(),

    body("nombre")
        .optional()
        .trim()
        .isLength({ min: 3 }).withMessage("El nombre necesita al menos 3 caracteres"),

    body("precio")
        .optional()
        .isFloat({ min: 0 }).withMessage("El precio tiene que ser un numero mayor o igual a 0")
        .toFloat(),
    
    body("stock")
        .optional()
        .isInt({ min: 0 }).withMessage("El stock tiene que ser un entero mayor o igual a 0")
        .toInt(),

    body("categoria")
        .optional()
        .isMongoId().withMessage("La categoria tiene que ser un id válido"),

    body("imagen")
        .optional()
        .trim()
]