# Clase 18 — CRUD completo desde React

La clase pasada el front **leía**. Hoy escribe: crea, edita y borra
productos y categorías contra la API, con imagen incluida.

> ⭐ **Hoy no se toca el back.** Ni una línea. Todo lo que hace falta ya
> está escrito desde las clases 13, 14 y 16: multer, el validator,
> `proteger` y `exigirRol`. La clase es usarlo desde el navegador.

**La idea para llevarse:** el front **no vuelve a pedir la lista** después
de cada cambio. Usa lo que la API le devolvió y toca el estado.

---

## Qué hay acá

| | |
|---|---|
| `proyecto-react/` | ⭐ **acá trabajás.** Es como terminó la clase pasada: login y catálogo |
| `solucion/` | el `src/` terminado. **Abrilo al final**, para comparar |
| `archivos-sueltos/` | los archivos para copiar y pegar, uno por uno |
| `README.md` | esto |

> ⚠️ `solucion/` tiene la clase resuelta. Si la abrís al principio te quedás
> sin clase: lo que se aprende es escribir los hooks, no leerlos.

En `archivos-sueltos/`:

| archivo | va a |
|---|---|
| `useFetchCategorias.jsx` | `src/hooks/` |
| `useCrearCategoria.jsx` | `src/hooks/` |
| `useEliminarCategoria.jsx` | `src/hooks/` ⭐ el del 204 |
| `useCrearProducto.jsx` | `src/hooks/` ⭐ el de FormData |
| `useActualizarProducto.jsx` | `src/hooks/` |
| `useEliminarProducto.jsx` | `src/hooks/` |
| `Categorias.jsx` | `src/pages/` |
| `AdminProductos.jsx` | pisa al anterior **en el bloque 6**, con el botón de Borrar |
| `FormularioProducto-solo-alta.jsx` | `src/components/FormularioProducto.jsx` ← **el del bloque 4** |
| `FormularioProducto.jsx` | pisa al anterior **en el bloque 5**, cuando aprende a editar |
| `AdminProductos-sin-borrar.jsx` | `src/pages/AdminProductos.jsx` ← la tabla del bloque 5 |
| `armar-formdata.js` | se **pega adentro** de `src/utils/api.js` |
| `rutas-y-links.jsx` | los retoques a `main.jsx` y `Layout.jsx` |
| `estilos-clase-18.css` | se **pega al final** de `src/App.css` |

---

## El proyecto, después de hoy

```
src/
├── components/
│   └── FormularioProducto.jsx     ← carpeta nueva
├── context/
│   └── AuthContext.jsx
├── hooks/
│   ├── useActualizarProducto.jsx
│   ├── useCrearCategoria.jsx
│   ├── useCrearProducto.jsx
│   ├── useEliminarCategoria.jsx
│   ├── useEliminarProducto.jsx
│   ├── useFetchCategorias.jsx
│   ├── useFetchPerfil.jsx
│   └── useFetchProductos.jsx
├── pages/
│   ├── AdminProductos.jsx         ← nueva
│   ├── Categorias.jsx             ← nueva
│   ├── Index.jsx
│   ├── Layout.jsx
│   ├── Login.jsx
│   ├── PaginaError.jsx
│   ├── Perfil.jsx
│   ├── Productos.jsx
│   └── Registro.jsx
├── utils/
│   └── api.js                     ← se le agrega armarFormData
└── main.jsx                       ← dos rutas nuevas
```

**Un hook por operación.** Cinco hooks nuevos que se parecen mucho entre
sí, y está bien que se parezcan: el nombre del hook te dice adónde ir
cuando algo falla. Un hook genérico que reciba la ruta te deja mirando una
variable en vez de una URL.

---

## Antes de empezar

- [ ] `proyecto-react/` andando: `npm install` y `npm run dev`
- [ ] **No hay nada que instalar**, ni en el back ni en el front
- [ ] `STORAGE=local` en el `.env` del back
- [ ] `npm run seed` corrido (deja los usuarios listos, ver abajo)
- [ ] Una imagen chica a mano

> ⭐ **Los usuarios salen del seed.** Los tres entran con `Password1`:
>
> | email | rol |
> |---|---|
> | `sofia.martinez@email.com` | `admin` |
> | `diego.morales@email.com` | `vendedor` |
> | `martina.torres@email.com` | `usuario` ← el del 403 |
>
> ⚠️ `npm run seed` **vacía las colecciones**. Corrélo antes de empezar, no
> en el medio de la clase.

---

# Parte 1 · Categorías: el CRUD simple

Empezamos por categorías porque son dos campos, sin archivo y sin
referencias a otra colección.

## 1.1 · El hook de lectura

`useFetchCategorias.jsx` es `useFetchProductos` **con otra URL**. Copiá,
pegá, cambiá el nombre. No hay nada nuevo.

¿Para qué sirve si ya tenemos los productos? Para el `<select>` del
formulario de producto: **las opciones salen de la base**, no se escriben
a mano.

## 1.2 · El molde del hook de escritura

Este molde se repite cinco veces hoy:

```jsx
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

const crearCategoria = async (nombre) => {
  setLoading(true);
  setError(null);
  try {
    const respuesta = await fetchConToken("/categorias", {
      method: "POST",
      body: JSON.stringify({ nombre }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      setError(datos.error || "No se pudo crear la categoria");
      return null;
    }
    return datos;
  } catch (error) {
    setError(error.message || "No se pudo conectar con la API");
    return null;
  } finally {
    setLoading(false);
  }
};
```

Tres cosas:

1. **`fetchConToken`, no `fetch`.** Lo escribiste la clase pasada.
2. **`if (!respuesta.ok)`.** `fetch` no tira error con un 400.
3. **Devuelve el documento creado, no `true`.** El motivo está en 1.4.

## 1.3 · ⚠️ El 204 no tiene cuerpo

Este es **el error del día**. Si escribís el borrado así:

```jsx
const respuesta = await fetchConToken(`/categorias/${id}`, { method: "DELETE" });
const datos = await respuesta.json();   // ⬅️ explota
```

Vas a ver las tres cosas al mismo tiempo:

| | |
|---|---|
| **la pantalla** | muestra un error |
| **Network** | `DELETE → 204 No Content` |
| **la base** | la categoría ya no está |

```
SyntaxError: Unexpected end of JSON input
```

No falló el borrado: falló **leer la respuesta**. El controller del back
termina con `res.status(204).end()` — `.end()`, no `.json()`. El cuerpo
viene vacío, y `json()` sobre un cuerpo vacío no devuelve `null`: explota.

> ✅ **La regla: `json()` solo cuando sabés que hay un cuerpo.**

En el hook de borrado el único lugar con cuerpo es el error (el 404 sí
manda `{ error }`), así que el `json()` va **adentro del `if`**.

## 1.4 · Actualizar la pantalla sin recargar

Después de crear, la lista en pantalla quedó vieja. Hay dos caminos:

| | |
|---|---|
| **volver a pedir la lista** | siempre es la verdad · un viaje más · parpadea |
| **tocar el estado** | instantáneo · hay que tener el dato |

Y el dato lo tenemos, porque el POST **devolvió el documento creado**:

```jsx
setCategorias([...categorias, nueva]);
setCategorias(categorias.filter((c) => c._id !== id));
```

### ⭐ Probá esto

El modelo de categoría tiene `lowercase: true`. Escribí **`ELECTRONICA`**
en mayúsculas y dale Agregar: aparece **`electronica`**.

Porque no estás inventando el objeto, estás usando **el que devolvió el
back**, ya pasado por el modelo. Si hicieras `[...categorias, { nombre }]`
con lo que escribiste vos, la pantalla diría ELECTRONICA y la base otra
cosa: **la pantalla mentiría hasta el próximo F5**.

## 1.5 · ⚠️ Un agujero del back

Abrí `src/routes/categoria.routes.js`:

```js
router.post("/", limitadorCreacion, categoriaController.crear);
router.delete("/:id", validarId, categoriaController.eliminar);
```

Comparalo con el router de productos. **Faltan `proteger` y `exigirRol`.**
Las categorías están abiertas: cualquiera con un Postman las crea y las
borra.

El front manda el token igual (`fetchConToken` lo manda siempre), pero al
back no le importa. No está mal escrito el front: **falta un middleware en
el back**. Son tres líneas, y queda de ejercicio.

---

# Parte 2 · Productos: el que lleva archivo

## 2.1 · Un archivo no entra en un JSON

Un JSON es texto; un archivo son bytes. El cuerpo va como **`FormData`**,
que es el mismo formato que manda un `<form>` de HTML de toda la vida.

En `src/utils/api.js`, al lado de `fetchConToken`:

```js
export const armarFormData = (datos) => {
  const cuerpo = new FormData();
  Object.entries(datos).forEach(([clave, valor]) => {
    if (valor === "" || valor === null || valor === undefined) return;
    cuerpo.append(clave, valor);
  });
  return cuerpo;
};
```

## 2.2 · ⭐⭐ Acá se cobra la línea de la clase 17

Mirá lo que escribiste la clase pasada y **quedó sin usar**:

```js
if (opciones.body && !(opciones.body instanceof FormData)) {
  headers["Content-Type"] = "application/json";
}
```

Hoy entra por el otro camino. Si le pusieras `Content-Type` a mano, el
navegador **no agregaría el boundary** — la marca que separa un campo de
otro adentro del cuerpo, que vos no podés escribir. multer no puede partir
el paquete, `req.body` llega vacío, y el validator te contesta que el
nombre es obligatorio... cuando lo mandaste.

> Es el **400 de la clase 13**, visto desde el otro lado.

## 2.3 · ⚠️ El nombre del campo tiene que coincidir

```js
subida.single("imagen")         // el back
cuerpo.append("imagen", ...)    // el front
```

Si no coinciden, multer no ve ningún archivo, `req.file` queda `undefined`
y **el producto se guarda sin imagen y sin error**. Es un bug mudo: no se
rompe nada, simplemente no está la foto.

## 2.4 · ⚠️ El `<input type="file">` no se controla con `value`

```jsx
const [imagen, setImagen] = useState(null);

<input type="file" onChange={(e) => setImagen(e.target.files[0] || null)} />
```

Es de solo lectura por seguridad: si el navegador te dejara escribirle una
ruta, cualquier página podría robarte un archivo del disco. Guardás el
objeto `File`, no un texto.

---

# Parte 3 · Un formulario para alta y edición

No hagas dos formularios. Es el mismo HTML; lo único que cambia son los
valores iniciales y a quién le pedís que guarde:

```jsx
const esEdicion = Boolean(producto);

const resultado = esEdicion
  ? await actualizarProducto(producto._id, datos)
  : await crearProducto(datos);
```

## 3.1 · PATCH, no PUT

| | |
|---|---|
| **PUT** | reemplaza el documento entero: lo que no mandes, se pierde |
| **PATCH** | cambia solo los campos que mandaste |

Si editás el precio y el campo de imagen va vacío, con PATCH la imagen
queda como estaba. Con PUT la borrarías sin querer.

Y el validator del back ya dice lo mismo, desde la clase 14:

```js
validarCrearProducto      ->  body("nombre").notEmpty()
validarActualizarProducto ->  body("nombre").optional()
```

## 3.2 · ⚠️ Por qué `armarFormData` saltea los vacíos

Un `FormData` manda `""`, y **`""` no es lo mismo que no mandar nada**: el
validator lo recibe, lo mide y te contesta *"el nombre necesita al menos 3
caracteres"* por un campo que ni tocaste. Por eso los campos vacíos no se
agregan.

## 3.3 · ⭐ El `key`, o por qué el formulario se queda pegado

Probá esto **sin** el `key`:

1. Clic en **Editar** de la primera fila → el formulario se llena
2. Clic en **Editar** de otra fila → **el formulario no cambia**

Porque `useState(producto?.nombre || "")` se lee **una sola vez**, en el
primer render. React ve el mismo componente en el mismo lugar, lo reusa, y
los `useState` ya tienen valor.

La solución no está en el formulario: está en quien lo usa.

```jsx
<FormularioProducto key={editando._id} producto={editando} ... />
```

Un `key` distinto es, para React, **otro componente**: lo desmonta y lo
monta de cero, y ahí los `useState` leen los valores nuevos.

> Es el mismo `key` de las listas. No sirve solo para que React deje de
> quejarse: sirve para decirle **"esto es otra cosa"**.

## 3.4 · `setProductos` con función

```jsx
setProductos((anteriores) => [...anteriores, guardado]);   ✅
setProductos([...productos, guardado]);                    ⚠️
```

La segunda usa el `productos` que había cuando se creó esa función. Cuando
el estado nuevo se calcula a partir del anterior, siempre la primera.

---

# Parte 4 · Roles

```jsx
const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol);
```

Con eso se esconden los links del `Layout` y los botones de la tabla.

## ⚠️ Pero esconder un botón no es seguridad

Entrá con un usuario de rol `usuario` y probá las tres cosas:

1. Los links de administración **no están**
2. Escribí `/admin/productos` a mano en la barra → **entra igual**
3. Abrí la consola y mandá el POST vos mismo:

```js
await fetch("http://localhost:3098/api/productos", {
  method: "POST",
  headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
  body: new FormData(),
});
```

**403.**

La pantalla miente si quiere: **el navegador es del usuario**. Esconder un
botón es comodidad. El que decide es `exigirRol()`, y vive en el back.

> Misma idea que el CORS de la clase pasada: lo que pasa en el navegador
> es una conveniencia. La regla vive del otro lado.

---

# Parte 5 · Probarlo de punta a punta

1. Entrá con el usuario **admin**
2. Creá una categoría y fijate que entre **en minúscula**
3. Borrala → `204` en Network, se va de la lista, **sin error en pantalla**
4. Creá un producto **con imagen** → `201`, y el archivo aparece en
   `uploads/` del back
5. Andá al catálogo público: la imagen se ve
6. Editá **solo el precio** → `PATCH 200`, y la imagen sigue ahí
7. Hacé clic en Editar de una fila y después de otra: los campos cambian
8. Borrá el producto → `204`, y el archivo **también se fue** de `uploads/`
9. Salí, entrá con el usuario de rol `usuario`, y probá el 403

---

## Si algo no anda

| síntoma | causa |
|---|---|
| *Unexpected end of JSON input* al borrar | le hiciste `json()` a un 204 |
| `400` al crear con imagen y `req.body` vacío | pusiste `Content-Type` a mano |
| el producto se guarda **sin** imagen, sin error | el nombre del campo no es `imagen` |
| *"el nombre necesita 3 caracteres"* al editar algo que no tocaste | estás mandando `""` en vez de no mandar nada |
| el formulario de edición se queda con los datos viejos | falta el `key` |
| `403` al crear | tu usuario no es `admin` ni `vendedor` |
| `401` y te saca | venció el refresh: volvé a entrar |
| pantalla en blanco, *Cannot destructure 'usuario'* | editaste `AuthContext.jsx` con la página abierta. **F5** |

---

## Las cinco cosas para llevarse

1. **Un 204 no tiene cuerpo.** `json()` solo cuando sabés que hay uno.
2. **Un archivo no entra en un JSON.** Va en `FormData`, y el
   `Content-Type` lo pone el navegador, no vos.
3. **`""` no es lo mismo que no mandar nada.**
4. **Un `key` distinto es otro componente** para React.
5. **Esconder un botón no es seguridad.** La regla vive en el back.
