# Clase 14 — Validación con Zod

Hasta hoy la API confiaba en lo que le mandaban. Un `precio: "gratis"` entraba
igual que un `precio: 45999`, y el error aparecía tres capas más abajo, en
Mongoose o en la base.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [validar-con-zod/](validar-con-zod) | **el kit para tu propio proyecto**: 2 archivos genéricos + guía de 4 pasos |
| [validar-con-zod/LEEME.md](validar-con-zod/LEEME.md) | cómo enchufarlo, los 5 errores típicos, y Zod vs express-validator |

El proyecto de la clase (`tienda-api`) sigue en la carpeta **12**: es el único
que avanza de clase en clase.

## El problema de hoy, en dos frases

Un dato mal formado que entra por la puerta **no explota en la puerta**:
explota adentro, cuando ya pasó por el controller y el service. El stack trace
te manda a mirar Mongoose, y el bug estaba en el `req.body`.

Validar es **poner el control en la puerta**, no en el fondo del pasillo.

## La idea de hoy, en un dibujo

```
limitador → express.json() → validarSchema(schema) → controller → service
                              │
                              ├─ no entra en la forma ──► 400 + la lista de errores
                              └─ entra ──► req.body = el dato LIMPIO
```

Un **schema** describe la forma que tiene que tener el dato.
`schema.safeParse(dato)` pregunta si entra en esa forma y devuelve
`{ success, data, error }` — **nunca lanza una excepción**.

## Lo que hay que entender

**Zod no sabe que existe Express.** No trae middlewares, no sabe qué es un
`req`. Es una librería de validación que serviría igual en un script de Node o
en el front. El middleware que la conecta con Express **lo escribís vos** —
uno solo, `validar-schema.js`, y no se toca nunca más.

Esa es toda la confusión con Zod, y se despeja en una frase.

## ⭐ El orden importa, y con archivos no es negociable

```js
router.post("/", subida.single("imagen"), validarSchema(schema), controller.crear);
//               └── Multer arma req.body ──┘  └── y recién acá se lee ──┘
```

En un `multipart/form-data` el `req.body` **no existe** hasta que Multer lo
arma. Un schema puesto antes ve un objeto vacío y devuelve `400` diciendo que
faltan los tres campos que sí mandaste. Es el mismo `400` de la clase 13, visto
desde el otro lado.

## Los códigos de hoy

| | Cuándo |
| :-- | :--- |
| **400** | el dato no entra en la forma del schema · y viene con **todos** los errores juntos, cada uno con su campo |
| **409** | el `email` o el `codigo` ya existe · ⚠️ esto **no** lo ve Zod: es un índice `unique`, y te llega como error `11000` |

```json
{
  "error": "Datos invalidos",
  "detalles": [
    { "campo": "paciente", "mensaje": "El nombre necesita al menos 3 caracteres" },
    { "campo": "duracion", "mensaje": "Minimo 15 minutos" }
  ]
}
```

Todos juntos y con el nombre del campo, para que el front sepa qué input marcar
en rojo.

## Y esto NO reemplaza al modelo de Mongoose

Son **dos puertas distintas**:

- **Zod** valida lo que entra por HTTP, apenas llega.
- **Mongoose** valida lo que se guarda, venga de donde venga: del seed, de un
  script, de la consola, de otro endpoint.

La regla práctica: **formato y limpieza en la puerta** (Zod), **invariantes del
dato en el modelo** (`required`, `enum`, `unique`, `ref`).

## Las tres cosas para llevarse

1. **El dato se valida en la puerta.** Si llega mal al service, el error va a
   aparecer en el lugar equivocado.
2. **`safeParse`, no `parse`.** `parse` lanza una excepción y te convierte un
   `400` en un `500`.
3. **En un form todo llega como texto.** `precio` llega `"45999"`, no `45999`:
   para eso está `z.coerce.number()`.

## Versión

Probado con **zod 4.6.7** y Node 24. En Zod 3 cambian dos cosas: `z.email()`
era `z.string().email()`, y `z.coerce` no existía.
