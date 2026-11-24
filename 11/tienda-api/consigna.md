# Ejercicio — el recurso `usuario`, en capas

Ya hicimos **categoría** (el molde) y **producto** (con la referencia). Ahora el
tercero, solos. No trae nada nuevo: es repetir el molde.

El modelo ya está escrito, en `src/models/usuario.js`. Tiene dos campos:
`nombre` y `email`.

## Lo que hay que hacer

1. Creá `src/services/usuario.service.js` con cinco funciones: `listar`,
   `obtenerPorId`, `crear`, `actualizar` y `eliminar`.
2. Creá `src/controllers/usuario.controller.js` con una función por endpoint,
   **con el `return` en cada caso de error**.
3. Creá `src/routes/usuario.routes.js` con el router.
4. Enchufalo en `index.js` con `app.use("/api/usuarios", usuarioRoutes)`.
5. Probá los cinco endpoints y **verificá el código de estado de cada uno**.
6. Sacá un `return` de un caso de error, pedí un id que no existe, y mirá **la
   consola del servidor**.

## Los cinco endpoints

| Método | Ruta | Controller | Service | Responde |
| :--- | :--- | :--- | :--- | :-: |
| GET | `/` | `listar` | `listar` | 200 |
| GET | `/:id` | `obtener` | `obtenerPorId` | 200 / **404** |
| POST | `/` | `crear` | `crear` | **201** |
| PATCH | `/:id` | `actualizar` | `actualizar` | 200 / 404 |
| DELETE | `/:id` | `eliminar` | `eliminar` | **204** |

## Lo que se corrige

| | |
| :--- | :--- |
| El router | ni un `if`, ni un `await`, ni un `res`. Solo método + ruta → función |
| El controller | **no importa ningún modelo**. Si hay un `.find(` ahí, está mal de capa |
| El service | no existe `req`, `res` ni `status`. Recibe datos y devuelve datos |
| Los códigos | 200 leer · 201 crear · 204 borrar · 404 no está |
| El 204 | va **vacío**: `res.status(204).end()`, no `.json()` |
| El `return` | antes de cada `res` que corta el flujo |
| El PATCH | `{ returnDocument: "after", runValidators: true }`, las dos juntas |

**La pregunta que resuelve las dudas de dónde va algo:** ¿esto seguiría sirviendo
si la API fuera un comando de terminal? Si sí, va en el service.

## Para probar

```bash
# listar
curl http://localhost:3000/api/usuarios

# crear
curl -X POST http://localhost:3000/api/usuarios ^
  -H "Content-Type: application/json" ^
  -d "{\"nombre\":\"Ana Nueva\",\"email\":\"ana@mail.com\"}"
```

> En PowerShell el `^` del final de línea no sirve: usá backtick (`` ` ``), o
> mejor armá el pedido en Postman.

Dos cosas para mirar cuando creás un usuario:

- el email se guarda **en minúscula** aunque lo manden en mayúscula (el schema
  tiene `lowercase: true`);
- si repetís un email, la API devuelve un **500 con HTML**. Eso es el índice
  `unique` del modelo, y que salga tan feo es el tema de la clase que viene.

## El extra, si llegás

En el service de **categoría**, impedí borrar una categoría que tenga productos
cargados. El seed deja una vacía a propósito (`almacenamiento`), así que podés
comparar: esa se tiene que poder borrar y `perifericos` no.

> Es el `ON DELETE RESTRICT` de MySQL, escrito a mano. Mongo no lo hace solo:
> `ref` **no** es una FOREIGN KEY. Y va en el service, no en el controller,
> porque mira **dos** colecciones.
