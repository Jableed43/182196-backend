# Clase 11 — Express: rutas, controllers y services

La clase pasada el servidor tenía **todo en un archivo**. Hoy armamos una API de
tienda con **tres recursos** — categoría, producto y usuario — y cada uno en
**tres capas**, de a uno por vez.

Los productos son **los mismos** de la tabla `productos` de MySQL de la clase 7.
Lo único nuevo es que la categoría ahora es una **referencia**.

## Arrancar

**1. Que MongoDB esté corriendo.** En PowerShell:

```powershell
Get-Service MongoDB
```

Tiene que decir **Running**. Si dice *Stopped*: `Start-Service MongoDB` como
administrador.

**2. Las dependencias:**

```bash
npm install
```

**3. El servidor:**

```bash
npm run dev
```

`--watch` reinicia solo cada vez que guardás. Abrí <http://localhost:3000>: tiene
que contestar la portada.

**4. Los datos:**

```bash
npm run seed
```

Deja 5 categorías, 8 productos y 3 usuarios. Se puede correr las veces que
quieras: empieza borrando.

> La base se llama **`tienda_api`**. No es la misma `tienda` del ejercicio de la
> clase 8: esa queda intacta.

## Qué hay y qué falta

| | Estado |
| :--- | :--- |
| `src/config/db.js` | **dado** — es el de la clase pasada |
| `src/models/` categoria · producto · usuario | **dados** — son de la clase pasada |
| `src/seed.js` | **dado** — los datos de prueba |
| `src/index.js` | la portada, y dos TODO |
| `src/routes/` | **vacía** |
| `src/controllers/` | **vacía** |
| `src/services/` | **vacía** |

## El camino de hoy

**Tres recursos, uno por vez.** Y para el primero, las tres capas de a una, en el
orden en que viaja una petición:

| | La pregunta que contesta | Carpeta |
| :-- | :--- | :--- |
| 1 · la **ruta** | ¿en qué URL y con qué método? | `routes/` |
| 2 · el **controller** | ¿qué le contesto, y con qué código? | `controllers/` |
| 3 · el **service** | ¿de dónde salen los datos y qué reglas hay? | `services/` |

| Recurso | Qué trae de nuevo |
| :--- | :--- |
| **categoría** | nada — es el molde. Dos campos y no apunta a nada |
| **producto** | la referencia a categoría (`populate`) y una ruta fija |
| **usuario** | nada: es repetir el molde. Lo escribís vos |

### ⭐ La regla del día

**No escribas la capa siguiente hasta que la anterior conteste.** Después de cada
capa, pedí la URL y mirá qué devuelve. Nada de escribir los nueve archivos y
probar al final.

## Las tres capas, y qué NO puede conocer cada una

| Capa | Qué hace | Qué **no** puede conocer |
| :--- | :--- | :--- |
| Route | qué método y qué URL | la lógica |
| Controller | lee `req`, arma `res`, elige el código | Mongoose, los modelos |
| Service | aplica las reglas y consulta | HTTP: `req`, `res`, los status |
| Model | habla con la base | todo lo demás |

**La pregunta que resuelve las dudas de dónde va algo:** ¿esto seguiría sirviendo
si la API fuera un comando de terminal? Si sí, va en el service.

## Los códigos de estado

| | Cuándo |
| :-- | :--- |
| **200** | leí o actualicé algo y lo devuelvo |
| **201** | creé algo |
| **204** | borré algo. La respuesta va **vacía**: `res.status(204).end()` |
| **404** | ese id no existe |

## Cinco cosas que te van a morder

**1. El prefijo se escribe UNA vez.** Está en el `app.use("/api/categorias", ...)`
del `index.js`. Adentro del router las rutas van `"/"` y `"/:id"`. Si lo escribís
en los dos lados, la URL final queda `/api/categorias/api/categorias` y da 404.

**2. Las rutas fijas van ANTES que las dinámicas.** `"/:id"` coincide con
cualquier cosa de un tramo, incluido `"sin-stock"`. Express se queda con la
primera que coincide.

**3. Falta el `return` antes de un `res`.** Y esto es lo peligroso: **Postman te
muestra una respuesta que parece bien**. El error aparece solo en la **consola del
servidor**. Si tu API anda raro, mirá la consola.

**4. Lo que viene por la URL es siempre texto.** `req.params.id` es `"5"`, no `5`.

**5. Si ves una página HTML con un error, no está roto.** Falta el manejo de
errores, que es el tema de la clase que viene. Hoy un dato inválido devuelve un
500 con HTML, y está a propósito.

## Si algo falla

| Síntoma | Causa |
| :--- | :--- |
| `ECONNREFUSED ... 27017` | MongoDB no está corriendo |
| `Cannot find package 'express'` | falta `npm install` |
| `EADDRINUSE :3000` | ya tenés un servidor levantado |
| `req.body` es `undefined` | falta `app.use(express.json())`, o mandaste el POST sin `Content-Type: application/json` |
| Un 404 en una ruta que juraste escribir | el prefijo está puesto dos veces |
| `Cannot set headers after they are sent` | falta un `return` antes de un `res` |
| `CastError ... value "sin-stock"` | `"/:id"` está arriba de una ruta fija |
| Una página HTML con un error | normal hoy: ver el punto 5 de arriba |
