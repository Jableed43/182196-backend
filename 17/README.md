# Clase 17 — Conectar React con tu API

Guía para arrancar de cero: crear el proyecto de React, levantarlo, y
preparar tu API para que el front pueda hablarle.

---

## Qué hay en esta carpeta

| | |
|---|---|
| `proyecto-react/` | un proyecto de React **completo y andando**. Entrá, `npm install`, `npm run dev` |
| `archivos-sueltos/` | los mismos archivos pero sueltos, para copiar y pegar en **tu** proyecto |

Dentro de `proyecto-react/src/`:

| | |
|---|---|
| `api.js` | el token, el header y el renovado automático |
| `hooks/useApi.js` | 🟦 el custom hook para pedir datos |
| `components/Registro.jsx` | 🟦 el formulario controlado |
| `components/Login.jsx`, `Panel.jsx`, `Productos.jsx` | la pantalla |

👉 Si querés **ver cómo quedó**, usá `proyecto-react/`.
👉 Si querés **aplicarlo a tu proyecto**, copiá de `archivos-sueltos/`.

La explicación larga de cada cosa está en
[`archivos-sueltos/EXPLICACION.md`](archivos-sueltos/EXPLICACION.md).

---

# Parte 1 · Crear un proyecto de React

## El comando

```powershell
npm create vite@latest mi-proyecto -- --template react
```

Te crea la carpeta `mi-proyecto` con todo adentro.

⚠️ **Los dos guiones sueltos (`--`) no son un error de tipeo.** Separan
los argumentos de `npm` de los argumentos de `vite`. Sin ellos, `npm` se
queda con `--template` y Vite te pregunta todo de nuevo a mano.

### Y después, siempre lo mismo

```powershell
cd mi-proyecto
```

```powershell
npm install
```

```powershell
npm run dev
```

⚠️ **`npm install` es obligatorio.** El comando de arriba crea los
archivos pero **no** descarga las dependencias. Si vas directo a
`npm run dev` te dice que no encuentra `vite`.

> 💡 Por eso en los repos nunca se sube `node_modules`: se sube el
> `package.json`, y cada uno corre `npm install`. Es lo mismo que venís
> haciendo con el back.

### Qué vas a ver

```
VITE v8.4.3  ready in 412 ms

➜  Local:   http://localhost:5173/
```

**El puerto es el 5173.** Acordátelo, porque lo vas a necesitar para
CORS en la Parte 3.

Dejalo corriendo en su propia terminal. Se recarga solo cada vez que
guardás un archivo.

---

## Qué te creó

```
mi-proyecto/
├── index.html           ← el único HTML. Tiene <div id="root">
├── package.json         ← las dependencias y los scripts
├── vite.config.js       ← configuración (podés no tocarla)
├── public/              ← archivos que se sirven tal cual
└── src/
    ├── main.jsx         ← el punto de entrada: mete App dentro de #root
    ├── App.jsx          ← tu componente raíz. ACÁ EMPEZÁS
    ├── App.css
    └── index.css        ← estilos globales
```

### Los dos archivos que importan al principio

**`src/main.jsx`** — casi nunca se toca:

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**`src/App.jsx`** — acá vivís vos.

### Los scripts

| | |
|---|---|
| `npm run dev` | el servidor de desarrollo. El que usás siempre |
| `npm run build` | arma la versión de producción en `dist/` |
| `npm run preview` | mirá el `build` antes de subirlo |
| `npm run lint` | revisa el código |

---

## ⚠️ Las variables de entorno en Vite son distintas

Creás un `.env` en la raíz del proyecto (al lado del `package.json`):

```
VITE_API_URL=http://localhost:3098/api
```

Y lo leés así:

```js
const URL = import.meta.env.VITE_API_URL;
```

**Dos trampas, las dos silenciosas:**

| | |
|---|---|
| tienen que empezar con **`VITE_`** | si no, es `undefined` y nadie te avisa |
| se lee con **`import.meta.env`** | `process.env` no existe en el navegador |

⚠️ Y hay que **reiniciar** `npm run dev` después de tocar el `.env`. No
se recarga solo.

⚠️ Todo lo que pongas en un `.env` de Vite **termina dentro del
JavaScript que ve el navegador**. No pongas secretos ahí: ni la clave de
Supabase, ni el `JWT_SECRET`, nada. Eso vive en el back.

---

# Parte 2 · Las dos terminales

Esto confunde al principio: **son dos proyectos distintos, corriendo al
mismo tiempo, en dos puertos distintos.**

```
  TERMINAL 1                        TERMINAL 2
  ──────────                        ──────────
  cd mi-api                         cd mi-proyecto
  npm run dev                       npm run dev

  localhost:3098                    localhost:5173
  tu API (Express)                  tu front (React)
         ▲                                 │
         └───────── fetch ─────────────────┘
```

Si apagás el back, el front sigue andando pero no trae datos. Si apagás
el front, el back ni se entera.

> 💡 Mongo es una tercera cosa que tiene que estar prendida. Si tu API no
> arranca, mirá eso primero.

---

# Parte 3 · ⚠️ Lo que hay que tocar en tu API: CORS

**Esto te va a pasar sí o sí.** Es el primer muro de la clase.

## El síntoma

Hacés el primer `fetch` desde React y en la consola del navegador
aparece:

```
Access to fetch at 'http://localhost:3098/api/productos' from origin
'http://localhost:5173' has been blocked by CORS policy: No
'Access-Control-Allow-Origin' header is present on the requested resource.
```

Y lo más desconcertante:

| | |
|---|---|
| en **Postman** el mismo pedido | **anda perfecto** |
| en los logs de tu API | aparece un **`200`** tranquilo |
| en **React** | falla |

## ⭐ Por qué: el que bloquea es el NAVEGADOR

Tu API no tiene nada roto.

El pedido **llega**, tu API **responde bien**, y el navegador recibe la
respuesta, no encuentra el header que la autoriza, y **la tira a la
basura antes de dársela a tu JavaScript**.

Postman no es un navegador. Por eso no le pasa.

### Qué es un "origen"

Tres cosas juntas: **protocolo + dominio + puerto**.

```
http://localhost:5173     ← tu front
http://localhost:3098     ← tu API
                ^^^^ un puerto distinto YA ES otro origen
```

Son dos orígenes distintos, y el navegador no deja que una página de uno
lea la respuesta del otro salvo que el servidor **diga que sí**.

## La solución

En tu **backend**:

```powershell
npm install cors
```

Y en `src/index.js`:

```js
import cors from "cors";

// ⚠️⚠️ ARRIBA DE TODO: antes de las rutas, antes de proteger,
//      antes del limitador.
app.use(cors({
    origin: process.env.CORS_ORIGEN || "http://localhost:5173",
    credentials: true
}));

// ... y recién después el resto
app.use(express.json());
app.use("/api/productos", productoRoutes);
```

Y en el `.env` **del back**:

```
CORS_ORIGEN=http://localhost:5173
```

Reiniciás el back y funciona.

### ⚠️ Tiene que ir ARRIBA DE TODO

No es una manía: **el navegador manda un pedido `OPTIONS` antes del
pedido real**, para preguntar si tiene permiso. Se llama **preflight**, y
el paquete `cors` lo contesta solo.

```
OPTIONS  /api/productos   204     ← esto no lo escribiste vos
POST     /api/productos   201
```

Si ponés `cors` **después** de una ruta protegida, ese `OPTIONS` se come
un `401`, y **el pedido real nunca sale**. Vas a ver un error de CORS que
no tiene nada que ver con lo que estás mirando.

> 💡 Si en la pestaña Network ves el doble de pedidos de los que
> esperabas, contá los `OPTIONS`. No están duplicados: la mitad son
> preguntas.

### ⚠️ No pongas `origin: "*"`

Es lo primero que vas a encontrar buscando el error, y va a andar.

Significa *"cualquier página de internet puede llamar a mi API"*, y
además es **incompatible con `credentials: true`**.

Poné los orígenes que realmente usás. Son dos:

```
CORS_ORIGEN=http://localhost:5173,https://mi-front.vercel.app
```

```js
origin: process.env.CORS_ORIGEN?.split(",") || "http://localhost:5173"
```

---

# Parte 4 · El resto de lo que hay que tener en cuenta

## 4.1 · `fetch` no falla cuando falla

```js
const respuesta = await fetch("/api/productos/no-existe");
// ⚠️ ESTO NO ENTRA AL CATCH.
```

**`fetch` solo rechaza si no hubo respuesta** (no hay red, el server está
caído). Un `404` o un `500` **son respuestas**, así que para `fetch` son
un éxito.

Hay que mirar `respuesta.ok` a mano:

```js
if (!respuesta.ok) {
    const error = new Error(datos.error);
    error.status = respuesta.status;
    throw error;
}
```

> 💡 Axios hace esto solo, y es la razón principal por la que mucha gente
> lo usa. En `archivos-sueltos/api.js` ya está resuelto.

## 4.2 · El token va en cada pedido

HTTP no se acuerda de nada. Cada pedido a una ruta protegida tiene que
llevar:

```
Authorization: Bearer <el access token>
```

⚠️ Con la palabra `Bearer` y **un espacio**. Sin eso, `401`.

No lo escribas en cada componente: ponelo **una sola vez**, en `api.js`.

## 4.3 · Tu API tiene que estar lista

Antes de empezar con el front, chequeá que el back tenga:

- [ ] `npm install cors` y el `app.use(cors(...))` arriba de todo
- [ ] el login devolviendo `accessToken` **y** `refreshToken`
- [ ] la ruta `POST /api/auth/refresh` andando
- [ ] `GET /api/auth/perfil` con `proteger`
- [ ] las rutas públicas realmente públicas (el catálogo se tiene que ver
      sin login)

Si algo de eso no está, volvé a las clases 15 y 16.

## 4.4 · ⚠️ El front esconde, el back prohíbe

```jsx
{usuario.rol === "admin" && <BotonBorrar />}
```

Eso **no protege nada**. Cualquiera puede mandar el `DELETE` desde
Postman y saltearse el front entero.

```js
router.delete("/:id", proteger, exigirRol("admin"), ...)   ← ESTA es la protección
{usuario.rol === "admin" && <BotonBorrar />}               ← esto es cortesía
```

**Las dos cosas, siempre.** Si de toda la clase te acordás de una sola,
que sea esta.

## 4.5 · Con `FormData` no se pone `Content-Type`

Si subís imágenes, lo tiene que armar el navegador, porque le agrega el
`boundary`:

```
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryX7aZ
                                   ^^^^^^^^ esto no lo podés escribir vos
```

Si lo escribís a mano, Multer no lo encuentra y tu API devuelve `400`.

---

# Arrancar el proyecto de esta carpeta

```powershell
cd proyecto-react
```

```powershell
npm install
```

```powershell
npm run dev
```

Creá un `.env` copiando el `.env.example` y poné el puerto de **tu** API.

Para que haga algo necesitás el back corriendo en la otra terminal, con
`cors` instalado y un usuario creado.

---

# Si algo no anda

| lo que ves | qué pasó |
|---|---|
| `blocked by CORS policy` | falta `cors` en el back, está **abajo** de las rutas, o el puerto no coincide |
| anda en Postman pero no en React | es CORS, siempre |
| `vite: command not found` | te faltó `npm install` |
| `import.meta.env.VITE_API_URL` es `undefined` | no empieza con `VITE_`, o no reiniciaste Vite |
| `process is not defined` | usaste `process.env`. En el navegador va `import.meta.env` |
| `401` en todo con un token nuevo | falta la palabra `Bearer` y el espacio |
| `undefined` donde esperabas datos | `fetch` no tira error con `404`. Mirá `respuesta.ok` |
| un `OPTIONS` antes de cada pedido | es el preflight. Es normal |
| el `OPTIONS` devuelve `401` | tenés un middleware antes de `cors` |
| dos pedidos iguales en Network | es `StrictMode` en desarrollo, monta dos veces a propósito |
| el puerto 5173 está ocupado | Vite agarra el 5174 solo. **Actualizá `CORS_ORIGEN`** |
| después del F5 cambia lo que muestra del usuario | ver abajo 👇 |

## ⭐ Un detalle que parece un bug y no lo es

Hacés login y dice **"Hola, Ana Perez"**. Apretás F5 y pasa a decir
**"Hola, ana@gmail.com"**.

No está roto. Son dos fuentes distintas:

| | de dónde sale |
|---|---|
| al hacer **login** | del `usuario` que devuelve `POST /auth/login`, que viene de la base y **tiene `nombre`** |
| después del **F5** | de `GET /auth/perfil`, que devuelve `req.usuario`, o sea **el payload del token** |

Y el payload del token lleva solo `id`, `email` y `rol`. **No lleva
`nombre`**, porque en el token se pone lo mínimo.

Tenés dos salidas, las dos válidas:

```js
// A) que /perfil vaya a la base (el front no cambia)
export const perfil = async (req, res) => {
    const usuario = await Usuario.findById(req.usuario.id);
    res.json({ usuario });
};
```

```js
// B) meter el nombre en el token (más rápido, pero queda viejo si lo cambian)
jwt.sign({ id: usuario._id, email: usuario.email, rol: usuario.rol, nombre: usuario.nombre }, ...)
```

> 💡 Es el mismo problema del rol: **lo que está adentro del token es una
> foto del momento en que se firmó.**

---

# Parte 5 · 🟦 Las dos piezas de React que pide el apunte

Esto es **todo del lado del front**. Lo único que cambia en el backend es
el `cors()` de la Parte 3.

## 5.1 · El formulario controlado

**El valor del input no lo guarda el navegador: lo guarda React.**

```
   value={...}   ──►  el input MUESTRA el estado
   onChange      ──►  el input PIDE cambiar el estado
```

El input es un espejo del estado, y el estado cambia porque el input
avisa. Un solo lugar manda.

💡 **Probá esto:** sacale el `onChange` a un input y escribí. No pasa
nada. No está roto: le sacaste la única forma de cambiar el estado que
está mostrando.

Con varios campos no van varios `useState`: va **un objeto** y **un solo
handler**.

```jsx
const [form, setForm] = useState({ nombre: "", email: "", password: "" });

const cambiar = (evento) => {
    const { name, value } = evento.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
};
```

```jsx
<input name="email" value={form.email} onChange={cambiar} />
```

⭐ La clave es el **`name` del input**: tiene que coincidir con la clave
del objeto.

| si te falta | qué pasa |
|---|---|
| el `name` del input | el campo nunca se llena, **y no hay ningún error en consola** |
| el `...anterior` | escribís el email y **se borra el nombre** |
| la clave en el `useState` inicial | React avisa que el input pasó de *no controlado* a *controlado* |

📁 Está en `src/components/Registro.jsx` y en
`archivos-sueltos/ejemplo-registro.jsx`.

## 5.2 · El custom hook `useApi`

Todo componente que pide datos repite lo mismo:

```jsx
const [productos, setProductos] = useState([]);
const [error, setError] = useState(null);

useEffect(() => {
    api.get("/productos").then(setProductos).catch(e => setError(e.message));
}, []);
```

Ocho líneas, **una vez por componente**. Un **custom hook** es una
función que empieza con `use` y que encapsula lógica **con estado** para
poder reusarla:

```jsx
const { datos: productos, error, cargando } = useApi("/productos");
```

Una línea. Y el `cargando` vino gratis, porque el hook ya lo traía.

### ⭐ Son dos capas, cada una con un trabajo

```
   api.js   →  QUIEN soy   (token, header, renovado automático)
   useApi   →  COMO pido   (datos, error, cargando)
```

El hook **no sabe nada de tokens**, porque usa `api.get` y no `fetch`. Si
llamara a `fetch` directo, tendrías que repetir el header y el renovado
adentro del hook.

| si te pasa | causa |
|---|---|
| el hook se queda pegado a la primera ruta | pusiste `[]` en vez de `[ruta]` en el `useEffect` |
| *"Rendered more hooks than during the previous render"* | llamaste al hook **adentro de un `if`**. React los identifica por el orden |
| querés usarlo para un POST | **no es para POST.** Un POST lo dispara un botón, no el montaje del componente |

⭐ **Un hook para traer datos, un handler para mandar datos.** Son dos
momentos distintos, y mezclarlos es el error más común.

📁 Está en `src/hooks/useApi.js` y en `archivos-sueltos/useApi.js`.

---

## Para seguir

- [`archivos-sueltos/EXPLICACION.md`](archivos-sueltos/EXPLICACION.md) —
  la explicación larga, con el renovado automático del token
- `16/COMO-FUNCIONA-LA-AUTENTICACION.md` — cómo funciona el login que
  estás consumiendo
