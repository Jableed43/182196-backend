// =====================================================================
//  proteger.js — EL MIDDLEWARE QUE CIERRA LAS RUTAS
//
//  Copialo a src/middlewares/proteger.js
//
//  Dos middlewares:
//      proteger          -> exige un token valido
//      exigirRol("admin") -> ademas exige un rol (opcional)
// =====================================================================

import { verificar } from "../utils/token.js";


export const proteger = (req, res, next) => {

    const cabecera = req.headers.authorization;

    if (!cabecera?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Falta el token" });
    }

    const token = cabecera.split(" ")[1];

    try {
        req.usuario = verificar(token);      // ⭐ el resto de la app lo lee de aca
        next();

    } catch (error) {

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Tu sesion vencio, volvé a iniciar sesion" });
        }

        return res.status(401).json({ error: "Token invalido" });
    }
};


// Opcional: para cuando no alcanza con "estar logueado".
export const exigirRol = (...roles) => (req, res, next) => {

    if (!roles.includes(req.usuario?.rol)) {
        return res.status(403).json({ error: "No tenes permiso para esto" });
    }

    next();
};


// =====================================================================
//  ⭐ EL HEADER SE LLAMA `Authorization` Y DICE `Bearer <token>`
//
//      Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
//
//  "Bearer" significa "el portador": quien tenga este papel, pasa. No
//  es decoracion, es un estandar — y el `split(" ")[1]` esta ahi para
//  sacar la palabra y quedarse con el token.
//
//  🗣️ El nombre del header miente un poco: dice "Authorization" pero
//     lo que hace es AUTENTICAR (decir quien sos). Autorizar (decir que
//     podes hacer) es el otro middleware.
//
//  ---------------------------------------------------------------------
//  ⭐⭐ 401 Y 403 NO SON LO MISMO
//
//      401 Unauthorized   "no se quien sos"      -> falta token, o esta mal
//      403 Forbidden      "se quien sos, y no"   -> tenes token, no permiso
//
//  Esa es la unica diferencia que importa, y es la que confunden todos:
//  401 es sobre la IDENTIDAD, 403 es sobre el PERMISO.
//
//  💡 Por eso `proteger` devuelve 401 siempre, y `exigirRol` 403.
//
//  ---------------------------------------------------------------------
//  ⭐ `req.usuario` ES EL PUENTE
//
//  El middleware verifica el token y deja el payload colgado del `req`.
//  A partir de ahi, cualquier controller sabe quien esta pidiendo:
//
//      const mios = await Producto.find({ dueno: req.usuario.id });
//
//  🗣️ Esto es LO MISMO que hacia Multer con `req.file` y
//     express-validator con el `req.body` ya limpio: un middleware
//     prepara algo en el `req` y el siguiente lo usa. Tercera vez que
//     aparece el patron.
//
//  ⚠️ Usá `req.usuario`, no `req.user`. Y sobre todo: UNO SOLO. Si la
//     mitad del codigo escribe `req.user` y la otra lee `req.usuario`,
//     te da `undefined` sin ningun error.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL ORDEN EN LA RUTA: `proteger` VA PRIMERO
//
//      router.post("/", proteger, subida.single("imagen"), validar..., controller.crear);
//
//  Si lo pones despues de Multer, un desconocido puede subir archivos a
//  tu servidor y recien ahi recibir el 401. El archivo ya viajo, ya
//  ocupo memoria, y si llego hasta el storage ya te costo plata.
//
//  🗣️ REGLA: rechazar lo antes posible. El middleware mas barato y mas
//     excluyente, primero.
// =====================================================================
