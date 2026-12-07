// =====================================================================
//  validar-schema.js — EL UNICO MIDDLEWARE QUE NECESITAS
//
//  Copialo a tu proyecto en src/middlewares/ y no lo toques mas.
//  Sirve para TODOS tus schemas: lo que cambia es el schema que le
//  pasas, no el middleware.
//
//  Antes: npm install zod
// =====================================================================

export const validarSchema = (schema) => (req, res, next) => {

    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {

        const detalles = resultado.error.issues.map((issue) => ({
            campo: issue.path.join("."),
            mensaje: issue.message
        }));

        return res.status(400).json({ error: "Datos invalidos", detalles });
    }

    req.body = resultado.data;      // ⭐ el dato ya limpio y convertido

    next();
};


// =====================================================================
//  ⭐ POR QUE RECIBE EL SCHEMA Y DEVUELVE OTRA FUNCION
//
//      const validarSchema = (schema) => (req, res, next) => { ... }
//                             └ recibe ┘  └── devuelve el middleware ──┘
//
//  Express llama a los middlewares con TRES parametros: (req, res, next).
//  No le podes pasar una funcion de cuatro.
//
//  Entonces `validarSchema(miSchema)` se ejecuta UNA VEZ, cuando se arma
//  la ruta, y deja en su lugar una funcion de tres que se "acuerda" del
//  schema.
//
//      router.post("/", validarSchema(miSchema), controller.crear);
//                       └ esto corre al arrancar, no en cada request ┘
//
//  💡 Es el mismo truco de multer({...}) y rateLimit({...}), que ya
//     usaste sin pensarlo: le pasas la configuracion, te devuelve el
//     middleware configurado.
//
//  ⚠️ EL ERROR QUE VAS A COMETER: olvidarte los parentesis.
//
//      router.post("/", validarSchema, controller.crear);        // ❌
//
//     Ahi le pasas la FABRICA a Express. Express la llama con
//     (req, res, next): el `schema` termina siendo el `req`, la fabrica
//     devuelve una funcion... y NO LLAMA A next().
//
//     ⚠️ Entonces no explota: LA PETICION SE QUEDA COLGADA. Sin
//        respuesta, sin error, sin una linea en la consola. Postman
//        gira para siempre. Verificado.
//
//     Es el peor error de los dos que se pueden cometer acá,
//     justamente porque no avisa. Si Postman nunca responde, mirá
//     los parentesis de la ruta antes que cualquier otra cosa.
//
//  ---------------------------------------------------------------------
//  ⭐ POR QUE SIRVE PARA CUALQUIER SCHEMA
//
//  Porque todos los schemas de Zod responden lo mismo:
//
//      { success: true,  data }
//      { success: false, error }     con error.issues: [{ path, message }]
//
//  El middleware no sabe que campos tiene tu schema. Usa tres cosas:
//  `safeParse`, `success` y `issues`. Nada mas.
//
//  ---------------------------------------------------------------------
//  ⭐⭐ `safeParse` Y NO `parse`
//
//      .parse(datos)       LANZA una excepcion
//      .safeParse(datos)   DEVUELVE { success: false, error }
//
//  Con `.parse()` la excepcion se va al manejador de errores, que no
//  sabe que es un ZodError, y la convierte en un **500**. Un dato mal
//  escrito por el usuario respondiendo "error interno del servidor".
//
//  🗣️ REGLA: `safeParse` por defecto. `parse` solo dentro de un
//     try/catch a proposito.
//
//  ---------------------------------------------------------------------
//  ⭐ LA LINEA QUE PARECE DE ADORNO
//
//      req.body = resultado.data;
//
//  Zod NO modifica el dato original: devuelve UNO NUEVO, ya con los
//  trim y los toLowerCase aplicados, y sin los campos que no estaban
//  en el schema.
//
//  Si no hacés esta asignacion, el controller sigue leyendo el req.body
//  crudo y todas las transformaciones se pierden.
//
//  ⚠️ Es facil de olvidar porque NO FALLA: simplemente no limpia nada.
// =====================================================================
