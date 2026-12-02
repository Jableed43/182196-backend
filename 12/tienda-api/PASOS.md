# Lo que falta completar

Dos pasos. Los dos salieron de probar el flujo real contra Supabase, no de
leer el codigo.

La version terminada, por si la necesitas de consulta:
`apuntes-utn/CODIGO/live-coding/backend/clase-13-multer-firebase/referencia/`

---

## Paso 1 — `eliminar` no borra la imagen

**Donde:** `src/services/producto.service.js`, en `eliminar`.

**Como se ve el problema:** borras un producto, responde `204`, y el archivo
sigue en el bucket. Cada producto borrado deja su imagen para siempre.

**El arreglo** (la misma forma que ya usas en `actualizar`):

```js
export const eliminar = async (id) => {

    const producto = await Producto.findByIdAndDelete(id);

    if (producto) await imagenService.borrar(producto.imagen);

    return producto;
};
```

`borrar()` ya se come su propio error y avisa por consola, asi que si la
imagen no estaba, el `DELETE` igual responde `204`. Eso es a proposito:
un archivo huerfano molesta, un producto que no se puede borrar es un bug.

**Para verificarlo:** mira el bucket antes y despues del `DELETE`.

---

## Paso 2 — el mensaje del tamaño miente

**Donde:** dos archivos que tienen que decir lo mismo.

| archivo | dice |
|---|---|
| `src/middlewares/subir-imagen.js` | `fileSize: 1 * 1024 * 1024` |
| `src/middlewares/manejar-errores.js` | `"maximo 5 MB"` |

Elegi uno y que el otro lo siga. Si va 5 MB, el `1` pasa a `5`.

**Para verificarlo:** manda un archivo de 2 MB. Con el limite en 1 MB tiene
que dar `400`; con el limite en 5 MB tiene que entrar.

---

## Lo que ya esta hecho y probado

- `storage/supabase.js` instalado y funcionando (`npm i @supabase/supabase-js`)
- `POST` con imagen: `201` y la URL publica abre de verdad
- `.txt` y archivo grande: `400`, nada sube
- codigo duplicado: `409` y **sin archivo huerfano** (la compensacion de `crear`)
- `PATCH` con imagen nueva: sube la nueva y borra la vieja

## Detalles chicos, para cuando sobre tiempo

- `storage/nombre-unico.js` no tiene el `|| ".jpg"` que si tiene la version
  del kit: un archivo sin extension queda sin extension.
- `manejar-errores.js` no tiene el caso de borde (400 generico).
