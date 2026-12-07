# Validar con Zod — cómo aplicarlo en tu proyecto

Código suelto para integrar en **tu** API. No es la copia de la clase: son
las dos piezas que necesitás y los pasos para engancharlas.

```
validar-con-zod/
├── validar-schema.js          ← el middleware. Uno solo, para todos los schemas.
└── schemas/
    └── ejemplo.schema.js      ← dos schemas de muestra + la tabla de reglas
```

---

## La idea en tres frases

1. Un **schema** describe la forma que tiene que tener un dato.
2. `schema.safeParse(dato)` pregunta si el dato entra en esa forma, y
   devuelve `{ success, data, error }` — **nunca lanza una excepción**.
3. El **middleware** hace esa pregunta antes del controller: si no entra,
   corta con `400`; si entra, reemplaza el `req.body` por el dato limpio.

Lo que confunde de Zod es esto: **Zod no sabe que existe Express.** No
trae middlewares. Es una librería de validación que serviría igual en un
script o en el front. El middleware lo escribís vos — y es uno solo,
`validar-schema.js`, que ya está escrito acá.

---

## Los 4 pasos

### 1. Instalar

```bash
npm install zod
```

### 2. Copiar los dos archivos

| de acá | a tu proyecto |
|---|---|
| `validar-schema.js` | `src/middlewares/validar-schema.js` |
| `schemas/ejemplo.schema.js` | `src/schemas/<tu-recurso>.schema.js` |

El middleware no se toca nunca más. En el schema reemplazás los campos
del ejemplo por los tuyos.

### 3. Escribir tu schema

Abrí `schemas/ejemplo.schema.js`: tiene la **tabla de reglas** (quiero
un email → `z.email()`, quiero un número que llega como texto →
`z.coerce.number()`, etc.) y los dos casos que vas a necesitar: el de
crear y el de actualizar.

```js
import { z } from "zod";

export const turnoSchema = z.object({
    paciente: z.string().trim().min(3, "El nombre necesita al menos 3 caracteres"),
    fecha:    z.coerce.date("La fecha no es valida"),
    duracion: z.coerce.number().int().min(15, "Minimo 15 minutos")
});
```

### 4. Engancharlo en la ruta

Dos líneas: el import y el middleware.

```js
import { validarSchema } from "../middlewares/validar-schema.js";
import { turnoSchema } from "../schemas/turno.schema.js";

router.post("/", validarSchema(turnoSchema), turnoController.crear);
```

Y listo. El controller ya recibe el dato validado y limpio.

---

## Dónde va en la cadena

```
limitador → express.json() → validarSchema(...) → controller → service
                              └ corta acá si esta mal ┘
```

**Si tu endpoint recibe un archivo**, el orden no es negociable:

```js
router.post("/", subida.single("imagen"), validarSchema(schema), controller.crear);
//               └── Multer arma req.body ──┘  └── y recien aca se lee ──┘
```

En un `multipart/form-data` el `req.body` **no existe** hasta que Multer
lo arma. Un schema puesto antes ve un objeto vacío y te devuelve `400`
diciendo que faltan los tres campos que sí mandaste. Verificado: pasa, y
el error te manda a buscar el bug en el lugar equivocado.

---

## Lo que devuelve cuando algo está mal

```json
{
  "error": "Datos invalidos",
  "detalles": [
    { "campo": "paciente", "mensaje": "El nombre necesita al menos 3 caracteres" },
    { "campo": "duracion", "mensaje": "Minimo 15 minutos" }
  ]
}
```

Todos los errores juntos, no de a uno, y cada uno con su campo — para que
el front sepa qué input marcar en rojo.

---

## Las cinco cosas que te van a morder

| síntoma | causa |
|---|---|
| **la petición se queda colgada**, sin respuesta y sin error en la consola | pusiste `validarSchema` sin los paréntesis: va `validarSchema(miSchema)` |
| `400` con `"expected object, received undefined"` y el campo vacío | el schema está **antes** de `subida.single(...)`: no hay `req.body` todavía |
| valida bien pero el `trim` no se aplica | te falta `req.body = resultado.data` (Zod devuelve un objeto NUEVO) |
| `500` en vez de `400` | usaste `.parse()` en vez de `.safeParse()` |
| `"precio: expected number, received string"` | en un form todo llega como texto: usá `z.coerce.number()` |

---

## Zod o express-validator: elegí uno

Hacen lo mismo. No los mezcles en el mismo proyecto.

| | express-validator | Zod |
|---|---|---|
| forma | un array de reglas por endpoint | un schema por recurso |
| el middleware | lo trae la librería (+ `validar`) | **lo escribís vos**, una vez |
| modifica `req.body` | sí, en el lugar | no: devuelve un objeto nuevo |
| se lee de un vistazo | no tanto | sí, como una ficha |
| sabe de HTTP | sí (`body`, `params`, `query`) | no, es agnóstica |

**Zod conviene** si querés ver la forma completa del dato de un vistazo, o
si además usás TypeScript (de un schema sale el tipo gratis).
**express-validator conviene** si necesitás validar `params`, `query` o
headers, que Zod por sí solo no toca.

---

## Y esto NO reemplaza al modelo de Mongoose

Son dos puertas distintas:

- **Zod** valida lo que entra por HTTP, apenas llega.
- **Mongoose** valida lo que se guarda, venga de donde venga: del seed, de
  un script, de otro endpoint, de la consola.

La regla práctica: **formato y limpieza en la puerta** (Zod), **invariantes
del dato en el modelo** (`required`, `enum`, `unique`, `ref`). Y `unique`
no es una validación: es un índice, y te llega como error `11000` que
convertís en `409`.

---

## Versión

Probado con **zod 4.6.7** y Node 24. Si usás Zod 3, dos cosas cambian:
`z.email()` era `z.string().email()`, y `z.coerce` no existía.
