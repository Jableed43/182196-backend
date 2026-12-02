// =====================================================================
//  subir-imagen.js - el middleware
//
//  Multer es un MIDDLEWARE, como el limitador o el validarId: se
//  cruza antes de llegar a tu controller.
//
//  Antes de usarlo:   npm install multer
// =====================================================================

import multer from "multer";


// 1 · DONDE DEJA EL ARCHIVO
//
//     memoryStorage lo deja en memoria, en file.buffer. No escribe
//     nada en el disco.
//
//     Es lo que queremos: el buffer se lo pasamos al adaptador, y el
//     adaptador decide si va al disco o a la nube. Con diskStorage,
//     Multer ya lo habria escrito y estariamos atados al disco.
const almacenamiento = multer.memoryStorage();


// 2 · QUE ARCHIVOS SE ACEPTAN
const filtro = (req, file, cb) => {

    const permitidos = ["image/jpeg", "image/png", "image/webp"];

    if (permitidos.includes(file.mimetype)) {
        return cb(null, true);
    }

    const error = new Error(`Solo se aceptan imagenes (llego ${file.mimetype})`);
    error.name = "ReglaDeNegocio";     // asi tu manejador de errores ya lo convierte en 400
    cb(error, false);
};


// 3 · LOS LIMITES
export const subida = multer({
    storage: almacenamiento,
    fileFilter: filtro,
    limits: {
        fileSize: 5 * 1024 * 1024      // 5 MB
    }
});


// =====================================================================
//  COMO SE ENCHUFA EN TU ROUTER
//
//      import { subida } from "../middlewares/subir-imagen.js";
//
//      router.post("/", subida.single("imagen"), controller.crear);
//      router.patch("/:id", validarId, subida.single("imagen"), controller.actualizar);
//
//  · .single("imagen")   UN archivo -> queda en req.file
//  · .array("imagenes", 5)   VARIOS -> quedan en req.files
//  · .none()             solo texto, ningun archivo
//
//  El texto entre parentesis es EL NOMBRE DEL CAMPO del formulario, y
//  tiene que coincidir exactamente. Si el cliente manda "foto" y vos
//  pusiste "imagen", Multer lanza LIMIT_UNEXPECTED_FILE.
//
//  ---------------------------------------------------------------------
//  multer({...}) ES UNA FABRICA
//
//  No es el middleware: DEVUELVE un objeto con middlewares adentro
//  (.single, .array, .none). Igual que rateLimit({...}).
//
//  ---------------------------------------------------------------------
//  OJO: EL ORDEN EN LA RUTA
//
//  Fijate que en el PATCH el validarId va ANTES de la subida. No es
//  casual: si el id es invalido, no tiene sentido recibir 5 MB para
//  despues tirarlos.
//
//  LA REGLA: lo barato de validar va antes de lo caro de hacer.
//
//  ---------------------------------------------------------------------
//  Y UNA QUE SORPRENDE A TODOS
//
//  express.json() NO SIRVE PARA ESTO. Un formulario con archivo se
//  manda como multipart/form-data, y express.json() solo entiende
//  JSON: req.body llega UNDEFINED y tu controller explota con
//  "Cannot read properties of undefined".
//
//  Quien lee el multipart es Multer. Si saca el middleware de la ruta,
//  el req.body vuelve a estar vacio.
//
//  Y en un multipart TODO LLEGA COMO TEXTO: precio es "1000", no 1000.
//  Mongoose lo convierte porque tu schema dice Number. Un checkbox
//  llega "on" y un campo vacio llega "".
// =====================================================================
