# Clase 12 — Middlewares y rate limiter

Este proyecto es **el punto donde quedamos la clase pasada**, ya terminado:
`categoría` y `producto`, cada uno en sus tres capas. No hace falta escribir
nada de eso: arranca andando.

Hoy no agregamos recursos. Agregamos **capas que se cruzan antes** de llegar al
router.

## Arrancar

**1. Que MongoDB esté corriendo.** En PowerShell:

```powershell
Get-Service MongoDB
```

**2. Las dependencias y los datos:**

```bash
npm install
npm run seed
npm run dev
```

Abrí <http://localhost:3000>. Tiene que contestar la portada con los dos
recursos.

## Qué hay que ande

| Método | Ruta | Responde |
| :--- | :--- | :-: |
| GET | `/api/categorias` | 200 · 5 categorías |
| GET | `/api/categorias/:id` | 200 / 404 |
| POST · PATCH · DELETE | `/api/categorias` | 201 · 200 · 204 |
| GET | `/api/productos` | 200 · 8 productos, con la categoría resuelta |
| GET | `/api/productos?categoria=:id` | 200 · filtrados |
| GET | `/api/productos/sin-stock` | 200 · 1 (la Webcam) |
| POST · PATCH · DELETE | `/api/productos` | 201 · 200 · 204 |

> El recurso **`usuario` no tiene rutas todavía**. El modelo está escrito y el
> seed le carga tres registros, porque lo vamos a necesitar en la clase de
> autenticación. Hoy no se toca: `GET /api/usuarios` da 404 y está bien.

## Lo que falta, y es el tema de hoy

Probá esto antes de empezar:

```bash
curl -X POST http://localhost:3000/api/categorias -H "Content-Type: application/json" -d "{}"
```

Te devuelve un **500 con una página HTML**. El error está bien detectado —el
modelo rechazó la categoría sin nombre— pero **nadie lo traduce**. Eso es lo que
arreglamos hoy, y es un middleware.

## Si algo falla

| Síntoma | Causa |
| :--- | :--- |
| `ECONNREFUSED ... 27017` | MongoDB no está corriendo |
| `buffering timed out after 10000ms` | falta el `await conectarDB()` antes del `listen` |
| `Cannot find package 'express'` | falta `npm install` |
| `EADDRINUSE :3000` | ya tenés un servidor levantado |
| `[]` en `/api/categorias` | falta `npm run seed` |
