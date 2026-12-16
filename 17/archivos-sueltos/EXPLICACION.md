# Conectar un front de React con tu API

> 📖 Si todavía no creaste el proyecto de React, empezá por el
> [`README.md`](../README.md) de la carpeta 17. Este documento es la
> explicación larga de **por qué** cada cosa está como está.

Kit para **tu** proyecto. Copiá `api.js` a `src/utils/` de tu front, agregá
CORS a tu back, y listo.

> ✅ Los archivos siguen la estructura de siempre: `utils/`, `context/`,
> `hooks/`, `pages/`. La misma que usás en Frontend.

Supone que tu API ya tiene login con `accessToken` + `refreshToken`
(clases 15 y 16). Si no la entendés del todo, leé primero
`COMO-FUNCIONA-LA-AUTENTICACION.md` de la clase 16.

---

## Lo primero: por qué te va a fallar antes de empezar

Abrís el front, hacés el primer `fetch` a tu API, y en la consola del
navegador aparece esto:

```
Access to fetch at 'http://localhost:3098/api/productos' from origin
'http://localhost:5173' has been blocked by CORS policy: No
'Access-Control-Allow-Origin' header is present on the requested resource.
```

**No está rota tu API.** En Postman el mismo pedido anda perfecto.

### Qué es un "origen"

Un origen son **tres cosas juntas**: protocolo + dominio + puerto.

```
http://localhost:5173     ← tu front
http://localhost:3098     ← tu API
                ^^^^ un puerto distinto YA ES otro origen
```

Son dos orígenes distintos, y el navegador, por seguridad, no deja que
una página de un origen lea la respuesta de otro **salvo que el servidor
diga explícitamente que sí**.

### ⭐ Lo que más confunde: el que bloquea es el NAVEGADOR

El pedido **llega** a tu API. Tu API **responde bien**. El navegador
recibe la respuesta, no encuentra el header que la autoriza, y **la tira
a la basura antes de dárselo a tu JavaScript**.

Por eso:

| | |
|---|---|
| Postman | **anda** — no es un navegador, no aplica esta regla |
| curl | **anda** — tampoco |
| React | **falla** — es una página en un navegador |

Y por eso mirar los logs del back no te dice nada: ahí vas a ver un `200`
tranquilo.

### La solución, en el back

```bash
npm install cors
```

```js
import cors from "cors";

// ⚠️ ARRIBA DE TODO, antes de cualquier ruta
app.use(cors({
    origin: "http://localhost:5173",     // el origen de tu front
    credentials: true
}));
```

⚠️ **Tiene que ir antes de las rutas.** Si lo ponés abajo, los headers no
llegan a tiempo y seguís con el mismo error.

Para producción, que salga del `.env`:

```js
app.use(cors({
    origin: process.env.CORS_ORIGEN?.split(",") || "http://localhost:5173",
    credentials: true
}));
```

```
CORS_ORIGEN=http://localhost:5173,https://mi-front.vercel.app
```

### ⚠️ No pongas `origin: "*"`

Va a andar, y es la respuesta que vas a encontrar en Stack Overflow.
Significa *"cualquier página de internet puede llamar a mi API"*, y es
incompatible con `credentials: true`.

Poné los orígenes que realmente usás. Son dos.

### ⭐ Y en Network vas a ver pedidos `OPTIONS` que vos no hiciste

```
OPTIONS  http://localhost:3098/api/productos   204
POST     http://localhost:3098/api/productos   201
```

Se llama **preflight**. Antes de mandar un pedido "no simple" (con
`Authorization`, con `Content-Type: application/json`, o que sea PATCH o
DELETE), el navegador manda primero un `OPTIONS` para preguntar
*"¿me dejás?"*.

El paquete `cors` responde ese `OPTIONS` solo. Vos no escribís nada.

⚠️ Pero si tenés un middleware que corta antes —un `proteger` mal puesto,
un limitador— el `OPTIONS` se come un `401` y **el pedido real nunca
sale**. Por eso `cors` va arriba de todo.

> 💡 Si en Network ves el doble de pedidos de los que esperabas, contá los
> `OPTIONS`. No están duplicados: la mitad son preguntas.

---

## El archivo que importa: `utils/api.js`

Copialo a `src/utils/api.js` de tu front. Cambiá la URL del principio y ya
está.

Hace tres cosas, y las tres en **un solo lugar**:

1. guarda los tokens
2. le pega el header `Authorization` a cada pedido
3. **renueva el token solo cuando vence**

Tus hooks quedan así:

```jsx
import { fetchConToken } from "../utils/api";

const respuesta = await fetchConToken("/auth/perfil");
if (!respuesta.ok) throw new Error("Tu sesion termino");
const datos = await respuesta.json();
```

⭐ **Devuelve una `Response`, no los datos.** A propósito: seguís haciendo
tu `respuesta.ok` y tu `await respuesta.json()` como siempre. Lo único que
le sacaste al hook es el header.

**Ni una palabra sobre tokens.** Ni un `if (status === 401)`.

---

## ⭐⭐ El renovado automático, que es el punto de la clase

El access token dura poco (15 minutos, o lo que hayas puesto). Cuando
vence, el usuario **no tiene que volver a loguearse**: el front usa el
refresh token y sigue.

```
1. el pedido sale con el access token
2. el back contesta 401  (venció)
3. utils/api.js manda el refresh a /auth/refresh
4. guarda el par nuevo
5. ⭐ REPITE el pedido original
6. el componente recibe la respuesta buena
```

El componente **nunca se entera** de que hubo un 401.

⚠️ **El paso 5 es el que todos se olvidan.** Sin el reintento renovás el
token, pero el pedido que falló sigue fallando y el usuario ve un error
igual.

### Y un problema que no es obvio: la estampida

Si tu página hace tres pedidos a la vez y el token está vencido, los tres
reciben `401` y los tres arrancan a renovar.

Con la **rotación** de la clase 16 eso es un desastre: el primero
invalida el refresh token, y los otros dos descubren que el suyo ya no
está en la lista → `401` → **sesión cerrada sin que nadie la cerrara**.

Por eso en `utils/api.js` está esta variable:

```js
let renovando = null;

// ...
renovando = renovando || renovar();   // ⭐ si ya hay una en curso, esperá ESA
const sirvio = await renovando;
renovando = null;
```

Se llama *thundering herd*. Es el primer problema que te aparece en el
front **por una decisión del back**.

---

## Dónde guardar el token

| | ventaja | problema |
|---|---|---|
| `useState` | nada lo puede leer de afuera | **se pierde al recargar** |
| `localStorage` | sobrevive al recargar | cualquier JS de la página lo lee |
| cookie `httpOnly` | el JS **no** la puede leer | hay que tocar el back |

Este kit usa **`localStorage`**: es lo que vas a ver en el 90% de los
tutoriales y alcanza para tu proyecto.

⚠️ **Pero sabé la contra:** cualquier JavaScript que corra en tu página
puede leerlo, incluida una librería que instalaste sin mirar. Si te roban
el refresh token de ahí, lo tienen 7 días.

Lo correcto es una cookie `httpOnly`, que el navegador manda sola y el
JavaScript no puede leer. Si querés hacerlo, del lado del back necesitás
`cookie-parser`, y del lado del front `credentials: "include"` en cada
`fetch`.

---

## La sesión que sobrevive al F5

Recargás la página y seguís logueado. No porque el servidor se acuerde
—no se acuerda de nada— sino por esto:

```jsx
useEffect(() => {
    if (!hayToken()) return;

    api.get("/auth/perfil")
        .then((datos) => setUsuario(datos.usuario))
        .catch(() => borrarTokens());     // el token ya no sirve
}, []);
```

El token quedó en `localStorage`, y al abrir la página **volvemos a
preguntar quién es**. Eso es todo lo que significa "mantener la sesión"
en el front.

⭐ Y si el access token venció mientras no estabas, `utils/api.js` lo renueva
solo y esto funciona igual.

---

## El logout tiene dos mitades

```jsx
const cerrarSesion = async () => {
    await api.post("/auth/logout", { refreshToken: localStorage.getItem("refresh") });
    borrarTokens();      // ⭐ y la del front
};
```

| | qué hace | si falta |
|---|---|---|
| avisarle al back | borra el refresh token de la base | el refresh viejo sigue sirviendo 7 días |
| borrar del `localStorage` | corta la sesión en este navegador | el usuario toca "salir" y sigue adentro |

**Hacen falta las dos.** Es un error clásico hacer solo la segunda.

---

## ⚠️ FormData: no le pongas `Content-Type`

Si subís imágenes (clase 13), el pedido va con `FormData`:

```js
const cuerpo = new FormData();
cuerpo.append("imagen", archivo);
cuerpo.append("nombre", "Mesa");

await api.post("/productos", cuerpo);
```

Y acá hay una trampa: **con `FormData` NO se pone `Content-Type` a mano.**

Lo tiene que armar el navegador, porque le agrega el `boundary`:

```
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryX7aZ
                                   ^^^^^^^^ esto no lo podés escribir vos
```

Si lo escribís a mano, Multer no encuentra el boundary y tu API devuelve
`400`. Por eso `utils/api.js` tiene este `if`:

```js
if (opciones.body && !(opciones.body instanceof FormData)) {
    cabeceras["Content-Type"] = "application/json";
}
```

> 💡 Es el mismo `400` del boundary de la clase 13, visto desde el otro
> lado.

---

## Los errores que vas a tener

| lo que ves | qué pasó |
|---|---|
| `blocked by CORS policy` | falta `cors` en el back, o está **abajo** de las rutas, o el puerto del `origin` no coincide |
| anda en Postman pero no en React | es CORS, siempre |
| `401` en todo, con un token recién sacado | el header va `Authorization: Bearer <token>`, con la palabra y un espacio |
| `undefined` donde esperabas datos | `fetch` **no** tira error con un `404` o un `500`. Hay que mirar `respuesta.ok` |
| se desloguea solo a los pocos minutos | falta el reintento del paso 5, o te falta la variable `renovando` |
| el logout no desloguea | te falta borrar el `localStorage`, o te falta avisarle al back |
| `400` al subir una imagen desde React | le pusiste `Content-Type` al `FormData` |
| `import.meta.env.VITE_API_URL` es `undefined` | en Vite las variables **tienen que empezar con `VITE_`**, y hay que reiniciar el server |
| un `OPTIONS` antes de cada pedido | es el **preflight**, es normal, lo contesta `cors` |
| el `OPTIONS` devuelve `401` | tenés un middleware antes de `cors`. `cors` va arriba de todo |
| dos pedidos iguales en la pestaña Network | es `StrictMode` de React en desarrollo, monta dos veces a propósito. En producción no pasa |

---

## ⚠️ Una trampa de `fetch` que vale por toda la clase

```js
const respuesta = await fetch("/api/productos/no-existe");
// ⚠️ ESTO NO TIRA ERROR. respuesta.ok es false, pero no hay catch.
```

**`fetch` solo rechaza si no hubo respuesta** (no hay red, el server está
caído). Un `404` o un `500` **son respuestas**, así que para `fetch` son
un éxito.

Por eso `utils/api.js` tiene esto:

```js
if (!respuesta.ok) {
    const error = new Error(datos.error || "Algo salió mal");
    error.status = respuesta.status;
    throw error;
}
```

Convierte el `respuesta.ok === false` en una excepción de verdad, y recién
ahí `try/catch` sirve.

> 💡 Axios hace esto solo, y es la razón principal por la que mucha gente
> lo usa. Con `utils/api.js` ya lo tenés.

---

## Archivos de esta carpeta

Son para **copiar y pegar en tu proyecto**. Si querés ver todo esto
andando junto, está en `../proyecto-react/`.

| archivo | qué es | dónde va |
|---|---|---|
| `api.js` | ⭐ el que importa. Copialo tal cual | `src/utils/api.js` de tu **front** |
| `cors-en-el-back.js` | las líneas de CORS | `src/index.js` de tu **back** |
| `AuthContext.jsx` | quién está logueado: `login`, `registrar`, `logout` | `src/context/` de tu front |
| `useFetchProductos.jsx` | el hook de traer datos, sin token | `src/hooks/` de tu front |
| `useFetchPerfil.jsx` | el hook de una ruta protegida, con token | `src/hooks/` de tu front |
| `Login.jsx` | el formulario de login, controlado | `src/pages/` de tu front |
| `Layout.jsx` | el header con el `<Outlet />` | `src/pages/` de tu front |
| `main-con-rutas.jsx` | el mapa de rutas y el `AuthProvider` | reemplaza tu `src/main.jsx` |

---

## Cómo lo probás

1. Levantá el back (puerto 3098) y el front (puerto 5173) **al mismo tiempo**.
2. Abrí la consola del navegador, pestaña **Network**. Dejala abierta.
3. Hacé login. Mirá el pedido: la respuesta trae los dos tokens.
4. En **Application → Local Storage** mirá que estén guardados.
5. Recargá la página (F5). **Seguís logueado**: el `AuthContext` leyó el
   usuario del `localStorage`, sin pedirle nada al servidor.
6. ⭐ **La prueba que importa:** bajá `JWT_EXPIRES` a `60s` en el back,
   reinicialo, logueate, esperá un minuto y tocá cualquier botón. En
   Network vas a ver **tres** pedidos:

   ```
   GET  /api/productos        401   ← venció
   POST /api/auth/refresh     200   ← se renovó solo
   GET  /api/productos        200   ← el reintento
   ```

   Y en la pantalla, **nada**. El usuario no se enteró.

7. Tocá "cerrar sesión" y mirá que el `localStorage` quede vacío.

⚠️ Acordate de volver `JWT_EXPIRES` a `15m` cuando termines de probar.
