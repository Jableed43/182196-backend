# Clase 12 — Middlewares y rate limiter

La clase pasada armamos los recursos en capas: ruta → controller → service. Hoy
no agregamos ningún recurso. Agregamos **capas que se cruzan antes** de llegar
al router.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [tienda-api/](tienda-api) | el proyecto, con categoría y producto **ya andando** |
| [tienda-api/LEEME.md](tienda-api/LEEME.md) | **empezá por acá**: cómo arrancar y qué funciona |
| [tienda-api/consigna.md](tienda-api/consigna.md) | el ejercicio |

## Arrancar

```bash
cd tienda-api
npm install
npm run seed
npm run dev
```

## La idea de hoy, en un dibujo

```
   PETICIÓN
      │
      ▼
   [ registrar  ]
   [ limitador  ]   la FILA de middlewares
   [ json       ]
      │
      ▼
   [ router ] → [ controller ] → [ service ] → [ modelo ]
      │
      ▼
   RESPUESTA
```

**Un middleware es una función con tres parámetros: `(req, res, next)`.** Un
controller tiene dos. Y tiene siempre **dos salidas**:

| Si el middleware... | Pasa esto |
| :--- | :--- |
| llama a `next()` | sigue el que viene |
| contesta (`res.json`) | **corta**: lo de abajo nunca corre |
| hace las dos | `ERR_HTTP_HEADERS_SENT` |
| **no hace ninguna** | **la petición se cuelga, sin ningún error** |

## Los cuatro que escribimos

| Archivo | Para qué | Dónde se monta |
| :--- | :--- | :--- |
| `registrar.js` | loguear cada petición | `index.js`, primero |
| `validar-id.js` | rechazar un `:id` roto con un **400** | en cada ruta con `:id` |
| `no-encontrado.js` | el 404 en JSON | `index.js`, después de los routers |
| `manejar-errores.js` | traducir errores a códigos HTTP | `index.js`, **último** |

Y uno instalado: **`express-rate-limit`**, que devuelve **429** cuando alguien
abusa.

## Las dos reglas que hay que saber de memoria

1. **Un middleware tiene dos salidas: contestar, o `next()`.** Nunca las dos,
   nunca ninguna.
2. **El orden es la lógica.** Express corre la fila de arriba hacia abajo. Mover
   una línea del `index.js` cambia el comportamiento de toda la API, y no te
   avisa.

## Los códigos nuevos de hoy

| | Cuándo |
| :-- | :--- |
| **400** | lo que mandaste no tiene sentido (un id roto, un dato inválido) |
| **409** | está bien formado pero choca con algo que ya existe (`unique`) |
| **429** | demasiadas peticiones |

> El **404** sigue siendo "tiene sentido pero no existe", y lo sigue haciendo el
> controller. El 400 no se lo saca.
