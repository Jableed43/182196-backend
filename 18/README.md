# Clase 18 — Recuperar la contraseña

Un usuario se olvidó la contraseña. **No se la podés mandar por mail: vos
tampoco la sabés.** Lo que tenés guardado es un hash, y de un hash no se
vuelve.

> **No se recupera la contraseña. Se reemplaza.**

Y para reemplazarla hay que probar que sos vos **sin** usar la contraseña.
De ahí sale todo lo de hoy.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [proyecto-react/](proyecto-react) | el front de la clase 17 + las dos pantallas nuevas |
| [archivos-sueltos/](archivos-sueltos) | para copiar y pegar en **tu** proyecto |

| archivo suelto | qué es |
| :--- | :--- |
| `mailer.js` | → `src/utils/mailer.js` · mandar mails con Nodemailer |
| `reset-en-el-back.js` | las piezas del backend: el modelo, el service, el controller y las rutas |
| `ejemplo-olvide-password.jsx` | la pantalla que **pide** el reset |
| `ejemplo-reset-password.jsx` | la pantalla a la que lleva el link del mail |

El proyecto de la clase (`tienda-api`) sigue en la carpeta **12**.

## El flujo entero, en un dibujo

```
  1. el usuario pone su email        POST /auth/olvide-password
          │
          ▼
  2. el back genera un token         resetToken + resetTokenExpira (15 min)
     y manda un mail con un LINK     → http://localhost:5173/reset-password?token=...
          │
          ▼
  3. el usuario hace click           React lee el ?token= de la URL
          │                           con useSearchParams
          ▼
  4. escribe la contraseña nueva     POST /auth/reset-password { token, password }
          │
          ▼
  5. el back valida el token,        · guarda el hash nuevo
     lo QUEMA, y cierra              · borra el token (un solo uso)
     las sesiones abiertas           · vacía los refreshTokens
```

---

# Parte 1 · Lo que hay que instalar

En el **backend**:

```powershell
npm install nodemailer
```

En el **frontend**:

```powershell
npm install react-router-dom
```

Y al `.env` del backend:

```
FRONTEND_URL=http://localhost:5173

SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

💡 **Dejá las `SMTP_*` vacías.** Así el mail sale por la consola del
servidor en vez de mandarse de verdad: ves el link, no necesitás ninguna
cuenta de correo, y no hay credenciales dando vueltas.

---

# Parte 2 · Nodemailer

## 2.1 · Nodemailer no manda mails

**Habla con un servidor que los manda.**

```
   tu API  ──SMTP──►  servidor de correo  ──►  la casilla
```

Por eso pide host, puerto y credenciales: son las del servidor que va a
mandar **por vos**. Nodemailer es el que arma el sobre y se lo entrega.

## 2.2 · ⚠️ El link va al FRONT, no a la API

Este es el error de diseño más común de todo el flujo:

```
❌  http://localhost:3098/api/reset-password?token=...
✅  http://localhost:5173/reset-password?token=...
```

Si el link apunta a la API, el usuario hace click y **recibe un JSON en la
cara**. El link tiene que abrir una **pantalla** donde escribir la
contraseña nueva; recién esa pantalla llama a la API.

> El mail no sabe nada de tu API. Sabe de tu sitio.

## 2.3 · ⚠️ Mandar el mail no puede romper el endpoint

```js
try {
    await enviarMailDeReset(usuario.email, token);
} catch (error) {
    console.error("No se pudo mandar el mail:", error.message);
}
```

**El mail es un efecto, no el resultado.** Si el servidor de correo está
caído y eso explota, el usuario recibe un `500` cuando el token **ya quedó
guardado en la base**.

## 2.4 · Si querés mandar de verdad con Gmail

Necesitás una **contraseña de aplicación** (y 2FA activado en la cuenta).
La contraseña normal de Gmail da un error de autenticación que parece un
bug del código y no lo es.

---

# Parte 3 · El token

Al modelo de usuario:

```js
resetToken:       { type: String, select: false },
resetTokenExpira: { type: Date,   select: false }
```

Y en el service:

```js
const token = crypto.randomBytes(32).toString("hex");

usuario.resetToken = hashearToken(token);
usuario.resetTokenExpira = new Date(Date.now() + 15 * 60 * 1000);
```

## 3.1 · ¿Por qué no un JWT?

Porque un JWT **no se puede invalidar**: está firmado, no guardado. Y éste
tiene que morir apenas se usa.

Un token guardado en la base se borra. Uno firmado, no. Es el mismo motivo
por el que el *refresh token* de la clase 16 también vive en la base.

## 3.2 · ¿Por qué `select: false`?

Por lo mismo que `password`: nadie que pida un usuario tiene que recibir
de regalo **el token que permite cambiarle la contraseña**.

⚠️ Y entonces vuelve la asimetría de la clase 15: para leerlo hay que
pedirlo con `.select("+resetToken")`. Si te olvidás, llega `undefined`, la
comparación falla, y nada te dice por qué.

## 3.3 · ⭐ ¿Por qué hasheado?

**La base es una copia del token.** Si alguien la lee, puede cambiarle la
contraseña a cualquiera sin saber ninguna contraseña.

Pero con **SHA-256**, no con bcrypt. Y la razón vale más que la regla:

> bcrypt es lento **a propósito**, porque las contraseñas humanas son
> adivinables. Este token lo generaste vos, con 32 bytes aleatorios: no
> hay nada que adivinar. Un SHA-256 alcanza y es instantáneo.

Mismo razonamiento, distinta herramienta.

## 3.4 · ¿Por qué vence?

Un token de *"confirmá tu email"* puede durar días: lo peor que hace es
confirmar un email. **Éste cambia la contraseña.** Si alguien llega a ese
mail seis meses después, no tiene que poder usarlo.

**15 minutos, y un solo uso.**

---

# Parte 4 · `useSearchParams`

El usuario hace click en el mail y cae en:

```
http://localhost:5173/reset-password?token=abc123...
```

## 4.1 · Por qué recién ahora hace falta un router

Hasta la clase pasada la app tenía **una sola pantalla**: el estado decidía
si mostrar el login o el panel. Ninguna URL hacía falta.

Hoy **el usuario entra desde afuera**. Eso no es navegación interna: es
una dirección que tiene que existir.

```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<App />} />
    <Route path="/reset-password" element={<ResetPassword />} />
  </Routes>
</BrowserRouter>
```

## 4.2 · El hook

```jsx
const [searchParams] = useSearchParams();
const token = searchParams.get("token");
```

⭐ **Devuelve una tupla, igual que `useState`**: `[params, setParams]`.
Acá sólo leemos, así que desestructuramos el primero.

`.get("token")` devuelve **`null`** si el parámetro no está. No lanza, y no
es `undefined`: es `null`.

## 4.3 · ⚠️ El caso del link roto

```jsx
if (!token) return <p>Ese link está incompleto. Pedí uno nuevo.</p>;
```

Pasa más de lo que parece: clientes de correo que cortan URLs largas,
gente que escribe la dirección a mano.

## 4.4 · ⚠️ Pero el `if` va DESPUÉS de los hooks

```jsx
const [searchParams] = useSearchParams();
const [password, setPassword] = useState("");
const [error, setError] = useState(null);

if (!token) return <p>Link inválido</p>;   // ⬅️ acá, no arriba
```

Si lo ponés antes de los `useState`, en un render se llaman cuatro hooks y
en el otro uno, y React tira:

```
Rendered fewer hooks than expected
```

Es la **regla de los hooks**: se llaman siempre, en el mismo orden, en el
cuerpo del componente. React los identifica por el orden, no por el nombre.

---

# Parte 5 · Cerrar el ciclo

```js
const usuario = await Usuario.findOne({
    resetToken: hashearToken(token),
    resetTokenExpira: { $gt: new Date() },
}).select("+resetToken +resetTokenExpira +refreshTokens");

if (!usuario) throw invalido();
```

⭐ El **`$gt`** es de la clase 8. Las dos condiciones van en la **misma
consulta**: el token correcto *y* todavía vigente. No es un `if` después.

## ⭐⭐ Las tres cosas que pasan al cambiar la contraseña

```js
usuario.password = await hashear(password);

usuario.resetToken = undefined;         // 2 · un solo uso
usuario.resetTokenExpira = undefined;

usuario.refreshTokens = [];             // 3 · cierra las otras sesiones
```

1. se guarda el hash nuevo
2. **se quema el token** → el link no se puede volver a usar
3. **se vacían los `refreshTokens`** → se cierran las sesiones abiertas

> La **3** es la que nadie escribe, y es la que convierte *"cambié la
> contraseña"* en *"recuperé la cuenta"*. Si alguien te robó la cuenta,
> cambiar la contraseña no sirve de nada si su sesión sigue viva.

## Un mensaje para tres fallas

```js
"El link no sirve o ya venció"
```

Token inexistente, token ya usado y token vencido dan **el mismo** mensaje.
Mismo criterio que el `401` del login: no le cuentes al atacante en qué se
equivocó.

---

# Parte 6 · Probarlo de punta a punta

1. Pedí el reset desde el front con tu usuario.
2. **El mail aparece en la consola del servidor.** Copiá el link.
3. Pegalo en el navegador → la pantalla de contraseña nueva.
4. Cambiala.
5. Entrá con la contraseña **vieja** → `401`.
6. Entrá con la **nueva** → `200`.
7. ⭐ **Volvé a cargar el mismo link** y probá otra vez →
   *"El link no sirve o ya venció"*.

El paso 7 es el que importa: el token se quemó al usarse.

---

## Si algo no anda

| síntoma | causa |
| :--- | :--- |
| el click en el link devuelve un **JSON** | el link apunta a la API, no al front. Revisá `FRONTEND_URL` |
| `/reset-password` da **404** al hacer deploy | falta el *fallback de SPA*: el hosting tiene que mandar todo a `index.html`. En desarrollo Vite ya lo hace |
| *"Rendered fewer hooks than expected"* | el `if (!token)` está **arriba** de los `useState` |
| el token nunca coincide | te falta `.select("+resetToken")` en el `findOne` |
| siempre dice *"el link no sirve"* | hasheás al guardar y comparás sin hashear (o al revés). Tiene que ser lo mismo en los dos lados |
| el endpoint tira **500** si el correo falla | te falta el `try/catch` alrededor del `sendMail` |
| error de autenticación con Gmail | hace falta una **contraseña de aplicación**, no la contraseña de la cuenta |
| `429 Demasiadas peticiones` | el `limitador` es de 100 por minuto y React en desarrollo duplica los pedidos. Esperá un minuto |

## Las cuatro cosas para llevarse

1. **No se recupera la contraseña, se reemplaza.** Porque vos tampoco la
   sabés: tenés un hash.
2. **El link del mail es una credencial.** Hace lo mismo que una
   contraseña: vence, se usa una sola vez, y en la base no va en texto
   plano.
3. **El link va al front, no a la API.** El mail sabe de tu sitio, no de
   tus endpoints.
4. **Cambiar la contraseña cierra las otras sesiones.** Si no, no
   recuperaste nada.
