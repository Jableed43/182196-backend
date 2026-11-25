# Ejercicio — un middleware propio, y el 429 donde hace falta

Hoy en clase escribimos cuatro middlewares. Ahora dos cosas más, solos.

## Parte 1 · El middleware que faltaba

Escribí `src/middlewares/validar-paginacion.js`.

`GET /api/productos?pagina=2&porPagina=5` tiene un problema: **lo que viene por
la URL es texto**. Si alguien manda `?pagina=abc` o `?porPagina=99999`, no hay
nada que lo frene.

El middleware tiene que:

1. si no vienen, **no hacer nada** y llamar a `next()` (son opcionales);
2. si vienen y no son números enteros positivos, cortar con un **400**;
3. si `porPagina` es mayor a 50, cortar con un **400** (nadie pide 99999
   productos de una);
4. si están bien, convertirlos a número y dejarlos en `req.query` para que el
   controller los use ya convertidos.

Montalo **solo** en la ruta que lo necesita:

```js
router.get("/", validarPaginacion, productoController.listar);
```

> 💡 No hace falta que la paginación funcione: lo que se corrige es el
> middleware. Si querés hacerla andar, el service la recibe y usa
> `.skip()` y `.limit()`.

## Parte 2 · El limitador donde corresponde

El `limitadorCreacion` quedó montado en el POST. Montalo también en el
**DELETE** de productos, con su propio límite, y probá que al cuarto borrado
seguido te devuelve **429**.

> La pregunta a contestar en un comentario: ¿por qué el DELETE merece un límite
> más estricto que el GET?

## Lo que se corrige

| | |
| :--- | :--- |
| La firma | `(req, res, next)`. Tres parámetros, siempre |
| Las dos salidas | o contesta, o llama a `next()`. **Nunca las dos, nunca ninguna** |
| El `return` | antes de cada `res` que corta |
| El lugar | en la **ruta**, no en el `index.js`: solo le sirve a una |
| El código | **400** para un dato con formato roto, no 500 ni 404 |
| El orden | el middleware **antes** del controller en la lista de la ruta |

## Para probar

```powershell
curl.exe -s "http://localhost:3000/api/productos?pagina=abc"
curl.exe -s "http://localhost:3000/api/productos?porPagina=99999"
curl.exe -s "http://localhost:3000/api/productos?pagina=2&porPagina=5"
curl.exe -s "http://localhost:3000/api/productos"
```

Los dos primeros tienen que dar **400** con JSON. Los dos últimos, **200**.

## El extra, si llegás

Agregá al `registrar.js` **cuánto tardó** cada petición. Pista: `res` emite un
evento cuando termina de responder.

```js
res.on("finish", () => { ... });
```

> Para pensar: ¿por qué hay que medirlo con un evento y no poniendo un
> `console.log` al final del middleware?
