# Clase 18 — Crear desde React: un formulario con imagen

La clase pasada el front **leía**. Hoy **crea**: un producto, con su imagen,
desde el navegador.

> ⭐ **Hoy no se toca el back.** Ni una línea. Todo lo que hace falta ya
> está escrito desde las clases 13, 14 y 16: multer, el validator,
> `proteger` y `exigirRol`. La clase es usarlo desde el navegador.

**Las dos ideas para llevarse:**

1. Un archivo no entra en un JSON. Va en un `FormData`, y el
   `Content-Type` lo pone el navegador, no vos.
2. Después de crear, el front **no vuelve a pedir la lista**: usa lo que la
   API le devolvió y toca el estado.

---

## Qué hay acá

| | |
|---|---|
| `proyecto-react/` | ⭐ **acá trabajás.** Es como terminó la clase pasada |
| `archivos-sueltos/` | los archivos para copiar y pegar, uno por uno |
| `solucion/` | el `src/` con **todo** (incluso editar y borrar, que es el TP) |

> ⚠️ `solucion/` tiene más de lo que se da hoy. Si lo abrís al principio te
> quedás sin clase.

### Ya viene escrito en `proyecto-react/`

No hace falta que los escribas, y no hay nada nuevo en ellos:

| | por qué |
|---|---|
| `src/hooks/useFetchCategorias.jsx` | es el hook de lectura de la clase pasada con otra URL |
| el bloque `/* CLASE 18 */` de `src/App.css` | son estilos, no es el tema |

### Lo que se escribe hoy

| archivo | va a |
|---|---|
| `armar-formdata.js` | se pega al final de `src/utils/api.js` |
| `useCrearProducto.jsx` | `src/hooks/` ⭐ el del día |
| `FormularioProducto-solo-alta.jsx` | `src/components/FormularioProducto.jsx` |
| `AdminProductos-solo-alta.jsx` | `src/pages/AdminProductos.jsx` |
| `rutas-y-links.jsx` | **no se copia entero**: las dos líneas de `main.jsx` y la de `Layout.jsx` |

El resto de los archivos sueltos (`useActualizarProducto`,
`useEliminarProducto`, `Categorias.jsx`, los de categorías) son del
**ejercicio**, no de la clase.

---

## Los pasos

1. `npm install` y `npm run dev` en `proyecto-react/`.
2. Levantá la API de la clase 12 y corré `npm run seed`.
3. Entrá con **`sofia.martinez@email.com`** / **`Password1`** (rol `admin`).
4. Pegá `armarFormData` al final de `src/utils/api.js`.
5. Escribí `src/hooks/useCrearProducto.jsx`.
6. Escribí `src/components/FormularioProducto.jsx`.
7. Escribí `src/pages/AdminProductos.jsx`.
8. Agregá la ruta en `main.jsx` y el link en `Layout.jsx`.
9. Entrá a `/admin/productos` y creá un producto con imagen.

### Cómo sabés que anda

| | |
|---|---|
| el `POST` en Network | **201** |
| el `Content-Type` del pedido | `multipart/form-data; boundary=...` — nadie lo escribió |
| la tabla | la fila aparece **sin recargar** |
| `uploads/` en el back | el archivo está ahí |
| `/productos` | la imagen se ve en el catálogo |

Y probá mandar el formulario vacío: tienen que salir los mensajes del
validator, campo por campo.

---

## El ejercicio

Lo que falta **es el mismo molde**: cambia el método y la ruta.

1. `useActualizarProducto` con `PATCH`, y que el formulario elija POST o
   PATCH según si recibió un producto.
2. `useEliminarProducto` y el botón Borrar en la tabla.
3. Editá **solo el precio** y verificá que la imagen sobrevive.

> ⚠️ Una trampa: un **`204` no tiene cuerpo**. Si le hacés
> `await respuesta.json()` te explota con *Unexpected end of JSON input*
> aunque el borrado haya funcionado. `json()` solo cuando sabés que hay un
> cuerpo.

Y uno de tres líneas: abrí el router de categorías del back y comparalo con
el de productos. Le faltan `proteger` y `exigirRol`.

---

## Si algo se rompe

| síntoma | qué es |
|---|---|
| pantalla en blanco y *"Cannot destructure property 'usuario'"* | Fast Refresh después de tocar `AuthContext.jsx`. **F5** |
| el producto se crea **sin** imagen | el `<input>` no se llama `imagen`, que es lo que espera `subida.single("imagen")` |
| *"El nombre es obligatorio"* cuando lo mandaste | le pusiste el `Content-Type` a mano y se perdió el `boundary` |
| `useState is not defined` | te falta el `import { useState } from "react"` |
| creás el producto y la tabla no cambia | el hook no está devolviendo el documento creado |
