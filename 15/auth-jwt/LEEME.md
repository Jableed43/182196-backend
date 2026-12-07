# Autenticación con bcrypt + JWT — cómo integrarlo a tu proyecto

Código suelto para tu API. No es la copia de la clase: son las cinco
piezas y los pasos para engancharlas.

```
auth-jwt/
├── hash.js             → src/utils/hash.js          hashear y comparar contraseñas
├── token.js            → src/utils/token.js         firmar y verificar el JWT
├── proteger.js         → src/middlewares/proteger.js cierra las rutas
├── auth.service.js     → src/services/auth.service.js registro y login
└── usuario.modelo.js   → los 3 cambios que necesita tu modelo
```

---

## La idea en cuatro frases

1. **Nunca se guarda la contraseña.** Se guarda un **hash**: un texto del
   que no se puede volver atrás.
2. En el **login** no se compara el texto: se vuelve a hashear lo que
   escribió el usuario y se comparan los hashes.
3. Si coincide, el servidor firma un **token** y lo devuelve. El token
   dice *"quien tenga esto es Ana"*, y está firmado para que nadie pueda
   cambiarle el contenido.
4. En cada pedido siguiente, el cliente manda el token y un
   **middleware** lo verifica. Si está bien, deja el usuario en
   `req.usuario` y pasa.

**Autenticar ≠ autorizar.** Autenticar es *quién sos* (el token).
Autorizar es *qué podés hacer* (el rol). Son dos middlewares distintos y
dos códigos HTTP distintos.

---

## Los 5 pasos

### 1. Instalar

```bash
npm install bcrypt jsonwebtoken
```

### 2. Variables de entorno

Al `.env`:

```
JWT_SECRET=
JWT_EXPIRES=24h
BCRYPT_ROUNDS=10
```

Para generar el secreto:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**El secreto es la llave de toda la app.** Con él se puede fabricar un
token válido para cualquier usuario, admin incluido. Va en el `.env`, y
el `.env` en el `.gitignore`.

### 3. Tocar el modelo de usuario

Tres cosas (están comentadas en `usuario.modelo.js`):

| | |
|---|---|
| `password` | campo nuevo, `required`, y **`select: false`** |
| `email` | que tenga `unique: true` |
| `rol` | opcional: `enum` + `default: "usuario"` |

### 4. Copiar los cuatro archivos

A las carpetas de la tabla de arriba. En `auth.service.js` ajustá el
import del modelo si tu ruta es otra.

### 5. Las rutas

```js
import { proteger, exigirRol } from "../middlewares/proteger.js";

// públicas
router.post("/registro", validarRegistro, validar, authController.registrar);
router.post("/login",    validarLogin,    validar, authController.login);

// protegidas: alcanza con estar logueado
router.get("/perfil", proteger, usuarioController.perfil);

// protegidas: además hay que ser admin
router.delete("/usuarios/:id", proteger, exigirRol("admin"), usuarioController.eliminar);
```

El controller es de tres líneas, como los otros:

```js
export const login = async (req, res, next) => {
    try {
        res.json(await authService.login(req.body));
    } catch (error) {
        next(error);
    }
};
```

---

## Dónde va `proteger` en la cadena

**Primero. Siempre primero.**

```js
router.post("/", proteger, subida.single("imagen"), validarCrear, validar, controller.crear);
//               └ rechaza acá ┘
```

Si lo ponés después de Multer, un desconocido puede subir un archivo de
5 MB a tu servidor y recién después recibir el 401. El archivo ya viajó,
ya ocupó memoria, y si llegó al storage ya te costó plata.

La regla: **el middleware más barato y más excluyente, primero.**

---

## Lo que pasa en cada caso

Verificado corriendo, con `bcrypt 6.0.0` y `jsonwebtoken 9.0.3`:

| pedido | respuesta |
|---|---|
| `POST /registro` | `201` + usuario **sin el hash** + token |
| `POST /registro` con email repetido | `409` (lo frena el índice `unique`) |
| `POST /login` correcto | `200` + usuario + token |
| `POST /login` con contraseña mal | `401` "Email o contraseña incorrectos" |
| `POST /login` con email que no existe | `401` **el mismo mensaje** |
| `GET /perfil` con token | `200`, `req.usuario` tiene `id`, `email`, `rol` |
| `GET /perfil` sin token | `401` "Falta el token" |
| `GET /perfil` sin la palabra `Bearer` | `401` "Falta el token" |
| token con una letra cambiada | `401` "Token inválido" |
| token vencido | `401` "Tu sesión venció" |
| `GET /admin` siendo usuario común | **`403`** "No tenés permiso" |

---

## Las cosas que te van a morder

| síntoma | causa |
|---|---|
| **`500` en el login, con la contraseña correcta.** El log dice `Error: data and hash arguments required` | te falta el **`.select("+password")`** en el `findOne`. El hash viene `undefined` y `bcrypt.compare` lanza |
| el login rechaza siempre, sin error | guardaste la contraseña sin hashear en el registro, o la hasheaste dos veces |
| `401` en todas las rutas, con un token recién sacado | el header va `Authorization: Bearer <token>`, con la palabra `Bearer` y un espacio |
| el server no arranca: *"Falta JWT_SECRET"* | es a propósito: mejor que falle al arrancar que en el primer login |
| `req.usuario` es `undefined` en el controller | o te falta `proteger` en esa ruta, o escribís `req.user` en un lado y leés `req.usuario` en el otro |
| el rol que cambiaste no tiene efecto | el rol viaja **dentro** del token: el token viejo sigue diciendo el rol anterior hasta que vence |
| el login me devuelve **el mismo token** que el registro | no es un bug: mismo payload + mismo secreto + mismo segundo = mismo token |
| el login fallido devuelve **400** en vez de 401 | tu manejador de errores traduce `ReglaDeNegocio` a 400 fijo. Poné `res.status(error.status || 400)` |

---

## Las tres cosas que conviene entender, no copiar

**1. El token NO está encriptado.** Pegá uno en [jwt.io](https://jwt.io)
y vas a leer el contenido. Las dos primeras partes son JSON en base64 y
las lee cualquiera, sin la clave. La firma no esconde: **garantiza** que
nadie lo modificó.

Por eso en el payload va el `id` y nada privado. Nunca la contraseña,
nunca el hash.

**2. `401` y `403` no son lo mismo.**

- `401` = *no sé quién sos* → falta el token o está mal.
- `403` = *sé quién sos, y no podés* → token válido, permiso insuficiente.

**3. El mensaje de login es el mismo para las dos fallas.** Si dijeras
"ese email no existe", cualquiera puede probar mails contra tu API y
armar la lista de quién tiene cuenta. Se llama **enumeración de
usuarios**: en vez de adivinar dos cosas, adivinan una.

---

## Esto no reemplaza la validación

`proteger` dice *quién* es. No dice que los datos estén bien.

- **express-validator** valida el formato: que el email tenga forma de
  email, que la contraseña tenga 8 caracteres y una mayúscula.
- **bcrypt** entra después, cuando el dato ya pasó.

Y el largo mínimo de la contraseña **no se valida en el modelo**: lo que
se guarda es el hash, que siempre mide 60 caracteres. Validarías el hash,
no la contraseña. Es el ejemplo más claro de por qué las dos validaciones
no son la misma.

---

## Versiones

Probado con **bcrypt 6.0.0**, **jsonwebtoken 9.0.3**, mongoose 9, Node 24,
Windows.

`bcrypt` trae un binario compilado y acá instaló sin problemas. Si en otra
máquina te pide herramientas de C++, el reemplazo es `bcryptjs`: misma
API, todo en JavaScript, más lento. Cambiás el import y nada más.
