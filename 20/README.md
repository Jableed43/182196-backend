# Clase 20 — Terminar el CRUD

## ⚠️ Antes que nada

Esto **no es el integrador** de las clases anteriores. Es una **maqueta**: la
misma tienda, los mismos modelos, pero sin login, sin imágenes y sin
middlewares. Vive en su propia carpeta, su propia base (`tienda_maqueta`) y sus
propios puertos (**3099** y **5174**).

Tu integrador no se toca. Podés tener los dos prendidos al mismo tiempo.

---

## Las dos ideas de hoy

**1. Una colección que apunta a otra.**
El producto guarda el `_id` de su categoría. Mongo **no** verifica que exista —
eso lo hacemos nosotros. Y para mostrar el nombre en vez del id se usa
`populate`.

**2. Un formulario que se prellena.**
El mismo formulario sirve para crear y para editar. La diferencia la hace un
`useEffect`.

---

## Qué hay en esta carpeta

| Carpeta | Qué es |
|---|---|
| `proyecto-api/` | el backend, con **categorías** ya hecho. Arrancás acá |
| `proyecto-react/` | el front, con **categorías** ya hecho |
| `archivos-sueltos/` | los archivos de productos, por si te perdés en clase |
| `solucion/` | todo terminado. **Abrilo recién después de intentarlo** |

---

## Cómo arrancar

Dos terminales, una para cada proyecto.

### Terminal 1 — la API

```
cd proyecto-api
npm install
```

Copiá `.env.example` a `.env` (así, con el punto adelante y sin nada más).

```
npm run seed
npm run dev
```

Tenés que ver `🚀 API de la maqueta escuchando en http://localhost:3099/api`.

### Terminal 2 — el front

```
cd proyecto-react
npm install
```

Copiá `.env.example` a `.env` también acá.

```
npm run dev
```

Abrí `http://localhost:5174`. **Tienen que aparecer tres categorías**:
*almacen*, *bebidas* y *limpieza*. Si no aparecen, parate acá y avisá — no
sigas.

---

## Los pasos de la clase

### Backend

1. **`src/models/producto.js`** — tres campos: `nombre`, `precio` y `categoria`.
   El último es el que importa: guarda un `ObjectId` con `ref: "Categoria"`.
2. **`src/services/producto.service.js`** — las cinco funciones, más
   `verificarCategoria`, que revisa que la categoría exista antes de guardar.
   Y el `populate` en las consultas.
3. **`src/controllers/producto.controller.js`** — igual al de categorías, con un
   `if` más: el del error `ReglaDeNegocio` que tira el service.
4. **`src/routes/producto.routes.js`** — las cinco rutas.
5. **`src/index.js`** — dos líneas: el import y el `app.use`.

Probá con Postman antes de seguir. **No pases al front hasta que el back ande.**

### Frontend

6. **`src/hooks/productos/`** — los cuatro hooks. El primero despacio; los otros
   tres son el mismo con otro `method`. Mirá los de `hooks/categorias/` al lado.
7. **`src/components/FormularioProducto.jsx`** — el formulario, con el `<select>`
   de categorías.
8. **`src/components/FilaProducto.jsx`** — una fila de la lista.
9. **`src/pages/Productos.jsx`** — la pantalla. Es `Categorias.jsx` con otros
   nombres.
10. **`src/App.jsx`** — el botón para cambiar entre las dos pantallas.

---

## El `return` en los controllers

Vas a ver que en los controllers el `return` aparece **solo** en algunos `res`:

```js
if (!producto) {
    return res.status(404).json({ error: "No existe ese producto" });
}

res.status(200).json(producto);
```

**No es porque uno sea un error.** El `return` corta la función. Fijate qué hay
escrito **abajo** de cada uno:

- abajo del 404 hay una línea más — el `res.status(200)`
- abajo del 200 no hay nada

Eso es todo. Sin el `return`, el 404 se manda **y la función sigue** y manda el
200 también.

> `res.json()` no termina la función. Manda la respuesta y sigue en la línea
> siguiente, como un `console.log`.

**La regla:** ¿hay código abajo que no querés que corra? `return`. ¿No hay nada
abajo? No hace falta. Ponerlo de más nunca rompe nada; que falte, sí.

---

## Cómo sabés que anda

| Probá esto | Tiene que pasar |
|---|---|
| Crear un producto eligiendo una categoría | aparece la fila con el **nombre** de la categoría |
| Crear uno sin elegir categoría | se crea igual, dice *sin categoria* |
| Apretar *Editar* en una fila | el formulario se llena, el select incluido |
| Apretar *Editar* en **otra** fila sin recargar | el formulario cambia a la nueva |
| Guardar un cambio | la lista cambia **sin recargar la página** |
| Borrar | desaparece la fila |
| Renombrar una categoría y volver a productos | **la fila del producto dice el nombre nuevo** |

El último es el más importante: nadie tocó el producto. El nombre no estaba
guardado ahí.

---

## Si algo no anda

| Lo que ves | Qué es |
|---|---|
| `Failed to fetch` en el navegador | la API no está prendida, o está en otro puerto |
| La lista vacía y sin error | te falta `npm run seed` |
| `No existe la ruta /api/productos` | te falta el `app.use` en `index.js` |
| El select vacío | no hay categorías, o te falta pasarle `categorias` al formulario |
| En la fila sale un id largo en vez del nombre | te falta el `.populate("categoria", "nombre")` |
| *"Rendered fewer hooks than expected"* | pusiste un `if (loading) return` **arriba** de los hooks. Va abajo |
| Apretás *Editar* en otra fila y el formulario no cambia | te falta el `useEffect` con `[producto]` |
| Guardás y la lista no cambia hasta recargar | te falta el `setProductos(...)` después del `await` |
| En la terminal: `ERR_HTTP_HEADERS_SENT` | te falta un `return` antes de un `res.` que tiene código abajo |

---

## Ejercicio

1. Agregá el campo **`stock`** al producto (un `Number` con `min: 0`): modelo,
   controller, formulario y fila.
2. Hacé que la fila muestre **"sin stock"** cuando el stock sea 0.
3. En el `<select>`, mostrá **solo las categorías activas**. Pista: el array ya
   lo tenés, es un `filter`.

El 3 no toca el backend. Si lo estás tocando, pensalo de nuevo.
