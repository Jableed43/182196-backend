# Roles y refresh tokens — cómo integrarlo

Sigue del kit de la clase 15 (`15/auth-jwt/`). Si todavía no tenés
`proteger`, `hash.js` y `token.js` andando, empezá por ahí.

```
roles-y-refresh/
├── exigir-rol.js       → src/middlewares/   autorizar por rol
├── token.js            → src/utils/         REEMPLAZA el de la 15: ahora son dos tokens
├── auth.service.js     → src/services/      REEMPLAZA el de la 15: refresh + logout
└── usuario.modelo.js   → el campo `refreshTokens` que falta
```

---

## Las dos cosas que resuelve

**1. Roles.** `proteger` dice *quién sos*. `exigirRol("admin")` dice *qué
podés hacer*. Son dos middlewares y dos códigos distintos: `401` y `403`.

**2. El logout, que con JWT no es trivial.** Un JWT vale porque su firma
cierra: el servidor no guarda nada. Entonces cuando el usuario toca
*"cerrar sesión"*, el servidor **no puede hacer nada**. El token sigue
válido hasta que vence.

La salida es tener **dos tokens**:

| | dura | viaja | se guarda en la base |
|---|---|---|---|
| **acceso** | 15 min | en cada pedido, en el header | no |
| **refresco** | 7 días | solo para pedir un acceso nuevo | **sí** |

El de refresco se guarda, **por lo tanto se puede borrar**. Logout =
sacarlo de la lista.

⚠️ **El logout no es instantáneo.** Hay una ventana igual a lo que dure
el token de acceso. Verificado: después del logout, el access token
sigue devolviendo `200` durante sus 15 minutos. Por eso dura poco.

---

## Los 4 pasos

### 1. Dos secretos en el `.env`

```
JWT_SECRET=
JWT_REFRESH_SECRET=
JWT_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
```

Generá **los dos** por separado:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Si usaras el mismo secreto para los dos, un token de acceso serviría
como refresco y al revés: `verify` solo mira la firma, no para qué fue
hecho.

### 2. El campo nuevo en el modelo

```js
refreshTokens: {
    type: [String],
    default: [],
    select: false
}
```

Un elemento por dispositivo logueado.

### 3. Reemplazar `token.js` y `auth.service.js`

Son los de la clase 15 más `firmarRefresh`, `verificarRefresh`,
`refrescar`, `logout` y `logoutTodos`.

### 4. Las rutas

```js
// públicas: el access token ya venció, no se puede exigir
router.post("/refresh", authController.refrescar);
router.post("/logout",  authController.logout);

// esta sí necesita saber quién la pide
router.post("/logout-todos", proteger, authController.logoutTodos);
```

Y las que quieras cerrar:

```js
router.get("/",       productoController.listar);                              // pública
router.post("/",      proteger, subida.single("imagen"), /*...*/);              // logueado
router.delete("/:id", proteger, exigirRol("admin"), validarId, /*...*/);        // solo admin
```

---

## Lo que pasa en cada caso

Verificado corriendo:

| pedido | respuesta |
|---|---|
| `POST /login` | `200` + **`accessToken` y `refreshToken`** |
| `POST /refresh` con el token bueno | `200` + un par **nuevo** |
| `POST /refresh` **reusando el anterior** | `401` (rotación) |
| `POST /refresh` después del logout | `401` |
| `POST /logout` | `204` |
| `GET /perfil` con el access, después del logout | **`200`** ← la ventana |
| `POST /logout-todos` con token | `204`, el array queda en 0 |
| `POST /logout-todos` sin token | `401` |
| `GET /productos` | `200`, público |
| `POST /productos` sin token | `401` |
| `DELETE /productos/:id` siendo usuario | **`403`** |
| `DELETE /productos/:id` siendo admin | `204` |

---

## ⚠️ Las tres trampas, las tres verificadas

**1. El `jti` del refresh token no es decoración.** Sin él la rotación
**no funciona**, y falla en silencio.

Un JWT es **determinista**: mismo payload + mismo secreto + mismo
segundo = el mismo token, byte por byte. Si el payload del refresco es
solo `{ id }`, dos refrescos en el mismo segundo dan tokens idénticos,
y `refrescar` saca uno de la lista y vuelve a guardar exactamente el
mismo. **El token usado sigue sirviendo.** Medido: devolvía `200`.

Con `jti: crypto.randomUUID()` devuelve `401`, como corresponde.

**2. `select: false` rompe el login, pero no el registro.** Y la
asimetría confunde:

- `Usuario.create(...)` aplica los `default`, así que `refreshTokens` es
  `[]` y el registro anda.
- `Usuario.findOne(...)` respeta el `select: false`, así que llega
  `undefined` y el login explota:

```
TypeError: Cannot read properties of undefined (reading 'push')
```

El arreglo:

```js
Usuario.findOne({ email }).select("+password +refreshTokens")
Usuario.findById(datos.id).select("+refreshTokens")
```

**3. `exigirRol` sin los paréntesis deja afuera a todo el mundo.** Es
una fábrica, como `multer({...})`. Sin paréntesis, Express la llama con
`(req, res, next)`, `roles` termina siendo `[req, res, next]`, y **todos
reciben 403**, el admin incluido.

---

## El rol viaja dentro del token

Si le cambiás el rol a alguien en la base, su token viejo sigue diciendo
el rol anterior **hasta que vence**. Un admin degradado sigue siendo
admin un rato.

Y acá se ve para qué sirve que el acceso dure poco: el refresco lleva
**solo el id**, así que al refrescar el servidor va a la base, lee el rol
**actual** y firma el acceso nuevo con ese. Un cambio de rol tarda como
máximo 15 minutos en aplicarse, en vez de 7 días.

---

## Lo que está simplificado a propósito

1. **Guardamos el token tal cual.** Lo correcto es guardar su **hash**:
   si te filtran la base, los refresh tokens son usables. Es el mismo
   razonamiento que con las contraseñas.
2. **El array crece y nadie lo limpia.** En producción va una colección
   `sesiones` con un índice TTL de Mongo que borra los vencidos solo.
3. **El refresh token viaja en el body.** Lo más seguro es una cookie
   `httpOnly`, para que el JavaScript de la página no pueda leerlo.

---

## Versiones

Probado con **jsonwebtoken 9.0.3**, bcrypt 6.0.0, mongoose 9, express 5,
Node 24.
