// =====================================================================
//  exigir-rol.js — AUTORIZAR, QUE NO ES LO MISMO QUE AUTENTICAR
//
//  Va en src/middlewares/exigir-rol.js, o pegado abajo de `proteger`
//  en el mismo archivo. Da igual: lo importante es que se usa DESPUES.
// =====================================================================

export const exigirRol = (...roles) => (req, res, next) => {

    // ⚠️ Si no paso `proteger` antes, req.usuario no existe.
    if (!req.usuario) {
        return res.status(401).json({ error: "Falta el token" });
    }

    if (!roles.includes(req.usuario.rol)) {
        return res.status(403).json({ error: "No tenes permiso para esto" });
    }

    next();
};


// =====================================================================
//  ⭐⭐ 401 Y 403: LA DIFERENCIA QUE CONFUNDEN TODOS
//
//      401 Unauthorized   "no se quien sos"      -> falta token, o esta mal
//      403 Forbidden      "se quien sos, y no"   -> token valido, sin permiso
//
//  401 es sobre la IDENTIDAD. 403 es sobre el PERMISO.
//
//  🗣️ El nombre del 401 esta mal puesto en el estandar y por eso se
//     confunde: dice "Unauthorized" pero significa "no autenticado".
//
//  ---------------------------------------------------------------------
//  ⭐ `(...roles)` — POR QUE TRES PUNTOS
//
//  Junta todos los argumentos en un array, asi la misma funcion sirve
//  para uno o para varios roles:
//
//      exigirRol("admin")                 -> roles = ["admin"]
//      exigirRol("admin", "moderador")    -> roles = ["admin","moderador"]
//
//  ---------------------------------------------------------------------
//  ⭐ ES OTRA FABRICA, LA TERCERA QUE VEN
//
//      multer({...})          -> devuelve middleware
//      validarSchema(schema)  -> devuelve middleware
//      exigirRol("admin")     -> devuelve middleware
//
//  ⚠️ Y el mismo error: SIN los parentesis le pasas la fabrica a
//     Express, que la llama con (req,res,next). `roles` termina siendo
//     [req, res, next], `roles.includes(...)` da false, y **todo el
//     mundo recibe 403**, admin incluido.
//
//  ---------------------------------------------------------------------
//  ⚠️⚠️ EL ORDEN NO ES OPCIONAL: `proteger` PRIMERO
//
//      router.delete("/:id", proteger, exigirRol("admin"), controller.eliminar);
//                            └ 1. quien sos ┘ └ 2. podes? ┘
//
//  Al reves, `req.usuario` no existe todavia. Por eso este middleware
//  tiene el `if (!req.usuario)` de arriba: si alguien invierte el
//  orden, devuelve 401 con un mensaje que se entiende, en vez de
//  explotar con "cannot read properties of undefined".
//
//  💡 Esa guarda es defensa contra tu propio despiste, no contra el
//     usuario. Vale la pena.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL ROL VIAJA DENTRO DEL TOKEN
//
//  Si le cambias el rol a alguien en la base, su token viejo sigue
//  diciendo el rol ANTERIOR hasta que vence. Un admin degradado sigue
//  siendo admin un rato.
//
//  🗣️ Es LA contra de no guardar sesion en el servidor, y es justo el
//     problema que resuelve el refresh token corto (ver refresh.js).
//
//  Si eso no te sirve, la alternativa es leer el rol de la base en cada
//  pedido — y ahi perdes la ventaja de no consultar:
//
//      const usuario = await Usuario.findById(req.usuario.id);
//      if (!roles.includes(usuario.rol)) ...
// =====================================================================
