# Cómo funciona la autenticación de nuestra API

Esta guía explica, paso a paso, el código que escribimos en las clases 15
y 16. No introduce nada nuevo: es **el mismo código**, contado despacio.

Leela con el proyecto abierto al lado. Cada sección dice de qué archivo
está hablando.

---

## Índice

1. [El problema que estamos resolviendo](#1-el-problema-que-estamos-resolviendo)
2. [Qué pasa cuando alguien se registra](#2-qué-pasa-cuando-alguien-se-registra)
3. [Qué pasa cuando alguien hace login](#3-qué-pasa-cuando-alguien-hace-login)
4. [Qué es exactamente un token](#4-qué-es-exactamente-un-token)
5. [Qué pasa en un pedido protegido](#5-qué-pasa-en-un-pedido-protegido)
6. [Por qué hay dos tokens](#6-por-qué-hay-dos-tokens)
7. [El logout, que es más raro de lo que parece](#7-el-logout-que-es-más-raro-de-lo-que-parece)
8. [Roles: `proteger` no es lo mismo que `exigirRol`](#8-roles-proteger-no-es-lo-mismo-que-exigirrol)
9. [Mapa: qué archivo hace qué](#9-mapa-qué-archivo-hace-qué)
10. [Probalo vos en Postman](#10-probalo-vos-en-postman)
11. [Los errores que vas a tener, y qué significan](#11-los-errores-que-vas-a-tener-y-qué-significan)
12. [Glosario](#12-glosario)

---

## 1. El problema que estamos resolviendo

Hasta la clase 14, nuestra API era **anónima**: cualquiera podía crear,
editar o borrar productos. No había forma de saber quién pedía qué.

Para que deje de serlo hay que resolver **tres** problemas distintos. Y
conviene separarlos, porque es la confusión más común:

| problema | nombre técnico | la pregunta |
|---|---|---|
| guardar contraseñas sin que se puedan leer | **hashing** | *¿cómo guardo esto sin guardarlo?* |
| que el servidor sepa quién pide | **autenticación** | *¿quién sos?* |
| que no todos puedan hacer todo | **autorización** | *¿qué podés hacer?* |

Cada uno tiene su herramienta: **bcrypt** para el primero, **JWT** para
el segundo, **roles** para el tercero.

### Y el problema de fondo: HTTP no se acuerda de nada

Cada pedido HTTP es independiente. El servidor no tiene memoria entre
uno y otro. Si Ana hace login y después pide `GET /api/productos`, para
el servidor ese segundo pedido viene de un desconocido.

🤔 **Entonces, ¿cómo hace cualquier app para "mantenerte logueado"?**

La respuesta es la idea central de todo esto: **el cliente tiene que
mandar una prueba en cada pedido.** Esa prueba es el token.

---

## 2. Qué pasa cuando alguien se registra

> **Archivos:** `src/services/auth.service.js` → `registrar`
> y `src/utils/hash.js`

```
POST /api/auth/registro
{ "nombre": "Ana Perez", "email": "ana@gmail.com", "password": "Secreta123" }
```

El recorrido completo, en orden:

```
1. validarRegistro  →  ¿el email tiene forma de email?
                       ¿la contraseña tiene 8 caracteres, una mayúscula, un número?

2. validar          →  si algo falló, corta acá con 400 y la lista de errores

3. controller       →  llama al service

4. service          →  hashea la contraseña

5. Mongoose         →  guarda el usuario (con el HASH, no la contraseña)

6. service          →  firma los dos tokens y los devuelve

7. controller       →  responde 201
```

### El paso 4 es el importante

```js
password: await hashear(password)
```

Y `hashear` es esto (`src/utils/hash.js`):

```js
export const hashear = async (password) => await bcrypt.hash(password, ROUNDS);
```

**Qué hace un hash:** convierte `"Secreta123"` en algo así:

```
$2b$10$N9qo8uLOickgx2ZMRZoMye1kvc7PWWbJ7Vb7LvKF.J8xH6n9ZQ8Iu
```

Y eso es lo que se guarda en Mongo. **La contraseña original no queda en
ningún lado.**

### "Pero entonces, ¿cómo verifican el login después?"

Esta es **la** pregunta, y la respuesta está en la sección 3. Pero antes,
tres cosas que hay que tener claras del hash:

**a) Es de una sola dirección.** Se puede ir de la contraseña al hash,
nunca al revés. **No es encriptar**: encriptar se puede deshacer, hashear
no.

> Por eso ninguna app seria puede *"recordarte"* tu contraseña: solo puede
> dejarte poner una nueva. Si una web te manda tu contraseña por mail, la
> tiene en texto plano, y eso es una bomba.

**b) La misma contraseña da hashes distintos cada vez.** Probalo:

```js
await hashear("Secreta123")   // $2b$10$N9qo8...
await hashear("Secreta123")   // $2b$10$7Kpd2...   ← ¡distinto!
```

Es por el **salt**: texto al azar que bcrypt agrega antes de hashear, y
después guarda *adentro* del hash. Mirá cómo se lee:

```
$2b$10$N9qo8uLOickgx2ZMRZoMye1kvc7PWWbJ7Vb7LvKF.J8xH6n9ZQ8Iu
 │   │  └──────────────────── salt + hash ──────────────────┘
 │   └─ rounds (10)
 └─ versión del algoritmo
```

⚠️ **Consecuencia práctica: nunca compares hashes con `===`.** Dos hashes
de la misma contraseña no son iguales. Siempre `bcrypt.compare`.

**c) Que bcrypt sea lento es a propósito.** `10 rounds` son 2¹⁰
iteraciones, y tarda unos 40 ms. Suena mucho para un login, y es la
gracia: si hashear una vez tarda 40 ms, probar un millón de contraseñas
tarda **12 horas** en vez de un segundo.

---

## 3. Qué pasa cuando alguien hace login

> **Archivo:** `src/services/auth.service.js` → `login`

```js
export const login = async ({ email, password }) => {

  const usuario = await Usuario.findOne({ email }).select("+password +refreshTokens");

  const coincide = usuario && (await comparar(password, usuario.password));

  if (!coincide) {
    const error = new Error("Email o contraseña incorrectos");
    error.name = "ReglaDeNegocio";
    error.status = 401;
    throw error;
  }

  return await darTokens(usuario);
};
```

### La respuesta a la pregunta de antes

**No se compara la contraseña: se vuelve a hashear lo que escribió el
usuario y se comparan los hashes.** Eso hace `bcrypt.compare`:

```
el usuario escribió:  "Secreta123"
en la base está:      "$2b$10$N9qo8..."

bcrypt.compare:  saca el salt del hash guardado
                 hashea "Secreta123" con ESE salt
                 ¿dio el mismo resultado?  →  true / false
```

Nunca hace falta recuperar la original. Solo hace falta poder repetir la
cuenta.

### Por qué `.select("+password +refreshTokens")`

En el modelo, esos dos campos tienen `select: false`:

```js
password:      { type: String, required: true, select: false },
refreshTokens: { type: [String], default: [], select: false }
```

Eso significa que **no vienen** en las consultas:

```js
await Usuario.find()               // sin password ni refreshTokens
await Usuario.findById(id)         // sin password ni refreshTokens
await Usuario.findOne({ email })   // sin password ni refreshTokens
```

**¿Para qué?** Para que el día que escribas `res.json(usuario)` no estés
publicando el hash de todos tus usuarios por HTTP. Es *"seguro por
defecto"*: te tenés que acordar de **pedirlo** cuando lo necesitás, en
vez de acordarte de **esconderlo** cada vez.

Y el login lo necesita. El `+` deshace el `select: false`, y los dos
campos van **en el mismo string, separados por un espacio**.

⚠️ Si te olvidás ese `+`, mirá la sección 11: es el error más común de
toda esta unidad.

### Por qué el mensaje es el mismo para las dos fallas

Fijate que si el email no existe y si la contraseña está mal, la
respuesta es **idéntica**: `401 "Email o contraseña incorrectos"`.

No es pereza. Si dijera *"ese email no existe"*, cualquiera podría probar
mails contra la API y armar la lista de **quién tiene cuenta**. Se llama
**enumeración de usuarios**: en vez de adivinar dos cosas (el mail y la
contraseña), adivina una.

---

## 4. Qué es exactamente un token

> **Archivo:** `src/utils/token.js`

```js
export const firmar = (usuario) => jwt.sign(
    { id: usuario._id, email: usuario.email, rol: usuario.rol },
    SECRETO,
    { expiresIn: DURACION }
)
```

Lo que sale de ahí es un texto largo con **tres partes separadas por
puntos**:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJpZCI6ImFiYyIsInJvbCI6ImFkbWluIn0 . 4sY0MgV7Ltz0zC4mmW0cFLqL
└──────────── header ──────────────┘   └────────────── payload ──────────┘   └──────── firma ────────┘
```

| parte | qué dice |
|---|---|
| **header** | qué algoritmo se usó (`HS256`) |
| **payload** | los datos: `id`, `email`, `rol`, `iat`, `exp` |
| **firma** | la prueba de que nadie lo modificó |

### ⚠️ Lo más importante de esta sección: el token NO está encriptado

Copiá cualquiera de tus tokens y pegalo en **[jwt.io](https://jwt.io)**.
Vas a **leer** el contenido. Sin la clave secreta. Sin ningún truco.

Las dos primeras partes son JSON en **base64**, que no es encriptación:
es una forma de escribir texto. Cualquiera las decodifica.

🤔 **Entonces, ¿para qué sirve?**

**La firma no esconde: garantiza.** Sin el secreto, nadie puede
**cambiar** el payload sin que la firma deje de coincidir.

Probalo: cambiale una letra a tu token y usalo. Da `401`. El servidor
recalcula la firma, no le cierra, y lo rechaza.

> **La frase para acordarse:** un JWT es como un documento con un sello
> de agua. Cualquiera puede leer lo que dice; nadie puede cambiarlo sin
> que se note.

⚠️ **Consecuencia práctica:** en el payload **nunca** va la contraseña,
ni el hash, ni un dato privado. Va el `id`, y el resto lo busca el
backend.

### Los campos que aparecen solos

`iat` ("issued at", cuándo se emitió) y `exp` ("expires", cuándo vence)
los agrega `jsonwebtoken`. Son segundos desde 1970.

### El secreto

```
JWT_SECRET=<una cadena larga y al azar>
```

**Con el secreto se puede fabricar un token válido para cualquier
usuario, incluido un admin.** No es "una contraseña más": es la
contraseña de todas.

Va en el `.env`, el `.env` va en el `.gitignore`, y nunca al front ni al
repositorio. Para generar uno:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 5. Qué pasa en un pedido protegido

> **Archivo:** `src/middlewares/proteger.js`

El cliente manda el token en un header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

Y `proteger` hace cuatro cosas:

```js
export const proteger = (req, res, next) => {

    const header = req.headers.authorization;

    // 1. ¿vino el header, y empieza con "Bearer "?
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Falta el token" })
    }

    // 2. sacar la palabra "Bearer" y quedarse con el token
    const token = header.split(" ")[1]

    try {
        // 3. ¿la firma cierra? ¿no venció?
        req.usuario = verificar(token)
        next()

    } catch (error) {
        // 4. si algo falló, 401 con el motivo
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Tu sesion vencio, volvé a iniciar sesion" });
        }
        return res.status(401).json({ error: "Token invalido" });
    }
}
```

### "Bearer" no es decoración

Significa *"el portador"*: **quien tenga este papel, pasa.** Es un
estándar, y el `split(" ")[1]` está ahí justamente para separar la
palabra del token:

```
"Bearer eyJhbGci..."  →  split(" ")  →  ["Bearer", "eyJhbGci..."]
                                             [0]         [1]
```

### ⭐ `req.usuario` es el puente

Esta es la línea que conecta todo:

```js
req.usuario = verificar(token)
```

`verificar` devuelve el payload, y lo dejamos **colgado del `req`**. A
partir de ahí, **cualquier** controller que venga después sabe quién está
pidiendo:

```js
export const perfil = async (req, res) => {
    res.json({ usuario: req.usuario });     // ← no consulta la base
};
```

```js
// y en tu proyecto podrías hacer:
const mios = await Producto.find({ dueno: req.usuario.id });
```

> 💡 **Esto ya lo viste tres veces.** Multer deja el archivo en
> `req.file`. express-validator deja el `req.body` ya limpio. Y ahora
> `proteger` deja el usuario en `req.usuario`. **Un middleware prepara
> algo en el `req` y el siguiente lo usa.** Es *el* patrón de Express.

⚠️ Usá siempre `req.usuario`, nunca `req.user`. Si la mitad del código
escribe uno y la otra lee el otro, te da `undefined` **sin ningún
error**, y es dificilísimo de encontrar.

### El orden en la ruta no es opcional

```js
router.post("/", proteger, exigirRol("admin","vendedor"), subida.single("imagen"), /* ... */);
//               └ 1 ────┘  └ 2 ───────────────────────┘  └ 3 ─────────────────┘
```

**`proteger` va primero, antes que todo.** Si estuviera después de
Multer, un desconocido podría subir una imagen de 5 MB al servidor y
**recién después** recibir el `401`. El archivo ya viajó, ya ocupó
memoria, y si llegó al storage ya costó plata.

> **La regla:** el middleware más barato y más excluyente, primero.

---

## 6. Por qué hay dos tokens

Esta es la parte que menos se entiende, así que empecemos por el
problema. **Con un solo token hay que elegir entre dos males:**

| | |
|---|---|
| que dure **mucho** (24 h) | cómodo, pero si lo roban lo tienen 24 horas y **no hay forma de invalidarlo** |
| que dure **poco** (unos minutos) | seguro, pero te desloguea todo el tiempo. Inusable |

No hay punto medio bueno: es **una sola pieza haciendo dos trabajos que
piden cosas opuestas.**

### La solución: partirla en dos

| | dura | viaja | se guarda en la base |
|---|---|---|---|
| **access token** | corto | en **cada** pedido, en el header | no |
| **refresh token** | largo (7 d) | **solo** a `/api/auth/refresh` | **sí** |

> **La analogía:** el access token es la **pulsera** del boliche y el
> refresh token es tu **DNI**. La pulsera la mostrás todo el tiempo y si
> la perdés no es gravísimo. El DNI lo mostrás una vez en la puerta y lo
> guardás.

### Y ahora se destraba todo, por tres razones distintas

**1. El access token dura poco, pero el usuario no se entera.** Cuando
vence, el front manda el refresh, recibe uno nuevo y sigue. Nadie
escribe la contraseña otra vez.

```
Ana usa la app  →  vence el access  →  el próximo pedido da 401
                                             ↓
                            el front manda el refresh token, solo
                                             ↓
                              recibe un access token nuevo
                                             ↓
                          reintenta el pedido → funciona
                          Ana nunca vio nada
```

**2. El refresh token se puede guardar porque viaja casi nunca.** Esto es
fácil de pasar por alto y es clave: guardar el **access** token
significaría **una consulta a la base en cada pedido** — justo la ventaja
que hacía atractivo a JWT. El refresh viaja una vez cada tanto, así que
guardarlo no cuesta nada.

Y como está guardado, **se puede borrar**. Eso es el logout (sección 7).

**3. Un token robado sirve lo que dure el access token.** Es la primera
vez que podemos **limitar el daño**.

> 🔧 **En nuestro proyecto el access token dura lo que diga `JWT_EXPIRES`
> en el `.env`.** Ahora mismo está en `60s`, a propósito, para poder ver
> el vencimiento sin esperar. En una app real sería `15m`.

### El refresh lleva solo el `id`. Y hay un motivo

```js
export const firmarRefresh = (usuario) => jwt.sign(
    { id: usuario._id, jti: crypto.randomUUID() },
    SECRETO_REFRESH,
    { expiresIn: process.env.JWT_EXPIRES_REFRESH || "7d" }
)
```

Nada de email ni rol. Dos razones:

1. **Vive 7 días**, y en 7 días el email o el rol pueden cambiar. Si los
   llevara adentro, estaría repartiendo datos viejos.
2. ⭐ **Al refrescar, el servidor va a la base y lee el rol actual.**
   Entonces un cambio de rol tarda como máximo lo que dure el access
   token en aplicarse, en vez de 7 días.

### ¿Qué es el `jti`?

`jti` = *"JWT ID"*: un identificador único del token. Es un campo
estándar, como `iat` y `exp`.

**Acá cumple una función concreta: que dos tokens nunca salgan iguales.**

Porque un JWT es **determinista**. Mismo payload + mismo secreto + mismo
segundo = **el mismo token, byte por byte**:

```js
jwt.sign({id:'abc'}, 's', {expiresIn:'7d'}) === jwt.sign({id:'abc'}, 's', {expiresIn:'7d'})
// true  ← sin jti
```

Y eso rompe la rotación en silencio (sección 7). Con
`jti: crypto.randomUUID()` cada token es distinto aunque todo lo demás
coincida.

### Por qué dos secretos distintos

```
JWT_SECRET=...
JWT_SECRET_REFRESH=...
```

Si fuera el mismo, **un access token serviría como refresh y al revés**:
`verify` solo mira la firma, no para qué fue hecho el token. Con secretos
distintos, un access presentado en `/refresh` falla con *"invalid
signature"*.

Generalos **por separado**, los dos.

---

## 7. El logout, que es más raro de lo que parece

### Primero, el problema

🤔 **Pregunta:** el usuario toca *"cerrar sesión"*. ¿Qué hace el
servidor?

La respuesta honesta: **no puede hacer nada.**

Un JWT vale porque **su firma cierra**. El servidor no guarda nada: hace
la cuenta y listo. Eso es lo que lo hace rápido… **y es exactamente lo
que lo hace imposible de revocar.** No existe ninguna lista de tokens
válidos donde tacharlo.

Borrar el token del `localStorage` ayuda, pero **si alguien ya lo tenía
copiado, sigue entrando**.

> **La analogía:** un JWT es como una entrada de cine con fecha impresa.
> Una vez impresa, el cine no puede anularla: solo puede esperar que pase
> la función.

### La solución: guardar los refresh tokens

En el modelo:

```js
refreshTokens: {
    type: [String],
    default: [],
    select: false
}
```

**Un elemento por dispositivo logueado.** Y cada vez que entregamos un
par de tokens (`darTokens`), guardamos el refresh:

```js
export const darTokens = async (usuario) => {
  const refresh = firmarRefresh(usuario)

  usuario.refreshTokens.push(refresh)      // ⭐ la línea que hace posible el logout
  await usuario.save()

  return { usuario: {...}, accessToken: firmar(usuario), refreshToken: refresh }
}
```

Entonces el logout es **sacarlo de la lista**:

```js
export const logout = async (refreshToken) => {
  if(!refreshToken) return

  let datos
  try { datos = verificarRefresh(refreshToken) } catch (error) { return }

  await Usuario.findByIdAndUpdate(datos.id, {
    $pull: { refreshTokens: refreshToken }
  })
}
```

**`$pull`** es un operador de MongoDB: *"de este array, saca los
elementos que coincidan"*. Es el opuesto de `$push`.

```
antes:   ["tokenA", "tokenB", "tokenC"]
$pull tokenB
después: ["tokenA", "tokenC"]
```

Se usa `$pull` en vez de leer el array, filtrarlo y guardarlo, porque es
**una sola operación atómica**. Si Ana se loguea en el celular en ese
mismo instante, un `filter` + `save` escribiría el array viejo encima y
**esa sesión desaparecería sin que nadie la cerrara**.

### ⭐⭐ Y ahora el punto que hay que entender: el logout no es instantáneo

Hacé esta prueba, en este orden:

| paso | resultado |
|---|---|
| `POST /api/auth/logout` con tu refresh | `204` |
| `POST /api/auth/refresh` con ese mismo refresh | `401` ✅ |
| `GET /api/auth/perfil` con tu access token de antes | **`200`** ⚠️ |

**El access token sigue funcionando.** No está roto: es cómo funciona.

> **El logout no apaga la sesión: corta la renovación.** Hay una ventana
> igual a lo que dure el access token. **Por eso dura minutos y no 24
> horas.** Ese número no es capricho: es cuánto tiempo aceptás que un
> token robado siga sirviendo.

### La rotación: un refresh token sirve UNA sola vez

```js
usuario.refreshTokens = usuario.refreshTokens.filter((token) => token !== refreshToken)
return await darTokens(usuario)
```

Cada refresco **invalida el token usado** y entrega otro.

**Para qué:** si te roban un refresh token y el ladrón lo usa, cuando vos
intentes refrescar el tuyo ya no está en la lista → `401` → tenés que
loguearte de nuevo. **Te enterás de que pasó algo.** Sin rotación, los
dos conviven 7 días y nadie se da cuenta.

Y acá es donde el `jti` deja de ser un detalle: **sin `jti`, el token
"nuevo" sale idéntico al viejo**, el `filter` lo saca y el `push` vuelve
a guardar exactamente el mismo. El token usado sigue sirviendo, y nada
avisa.

### `logout-todos`

Sale casi gratis, y todas las apps lo tienen:

```js
export const logoutTodos = async (id) => {
    await Usuario.findByIdAndUpdate(id, { refreshTokens: [] });
};
```

Vaciar el array = *"cerrar sesión en todos los dispositivos"*.

⚠️ Fijate que esta ruta **sí** lleva `proteger`:

```js
router.post("/refresh", authController.refresh);              // pública
router.post("/logout",  authController.logout);               // pública
router.post("/logout-todos", proteger, authController.logoutTodos)   // protegida
```

**¿Por qué las dos primeras son públicas?** Porque el access token ya
venció: si `/refresh` exigiera uno válido, no serviría para nada. Y
`/logout` ya sabe quién sos por el refresh token que le mandás.

`/logout-todos`, en cambio, necesita saber **de quién** son las sesiones
que va a cerrar, y eso lo dice el access token.

---

## 8. Roles: `proteger` no es lo mismo que `exigirRol`

> **Archivo:** `src/middlewares/exigir-rol.js`

```js
export const exigirRol = (...roles) => (req, res, next) => {

    if (!req.usuario) {
        return res.status(401).json({ error: "Falta el token" });
    }

    if (!roles.includes(req.usuario.rol)) {
        return res.status(403).json({ error: "No tenes permiso para esto" });
    }

    next();
};
```

| | pregunta | código si falla |
|---|---|---|
| `proteger` | *¿quién sos?* | `401` |
| `exigirRol("admin")` | *¿podés hacer esto?* | `403` |

### ⭐⭐ `401` y `403`: la diferencia que confunden todos

```
401 Unauthorized   "no sé quién sos"      → falta el token, o está mal
403 Forbidden      "sé quién sos, y no"   → token válido, permiso insuficiente
```

**401 es sobre la IDENTIDAD. 403 es sobre el PERMISO.**

> El nombre del `401` está mal puesto en el estándar: dice *"Unauthorized"*
> y significa *"no autenticado"*. Por eso siempre se mezclan.

### En nuestro proyecto

```js
router.get("/", productoController.listar);                      // cualquiera
router.post("/",      proteger, exigirRol("admin","vendedor"), /* ... */);
router.patch("/:id",  proteger, exigirRol("admin","vendedor"), /* ... */);
router.delete("/:id", proteger, exigirRol("admin","vendedor"), /* ... */);
```

El catálogo es público; crear, editar y borrar es para `admin` y
`vendedor`. Un usuario común puede **mirar** pero no tocar.

Los roles posibles están en el modelo:

```js
rol: { type: String, enum: ["usuario","admin","vendedor"], default: "usuario" }
```

⚠️ **`default: "usuario"` es importante.** Si el rol pudiera venir del
body del registro, cualquiera se registraría como admin. **El rol lo pone
el servidor, nunca el cliente.**

Para cambiarle el rol a alguien, por ahora se hace a mano:

```js
db.usuarios.updateOne({ email: "ana@gmail.com" }, { $set: { rol: "admin" } })
```

### ⚠️ `exigirRol` es una fábrica, y se usa CON paréntesis

Es el mismo patrón de `multer({...})` y `rateLimit({...})`: le pasás la
configuración y te devuelve el middleware.

```js
router.delete("/:id", proteger, exigirRol("admin"), /* ... */);   // ✅
router.delete("/:id", proteger, exigirRol, /* ... */);            // ❌
```

Sin paréntesis le pasás **la fábrica** a Express. Express la llama con
`(req, res, next)`, `roles` termina siendo `[req, res, next]`,
`roles.includes("admin")` da `false`, y **todo el mundo recibe 403** —
el admin incluido.

### Y el orden importa: `proteger` primero

Al revés, `req.usuario` no existe todavía. Por eso `exigirRol` tiene el
`if (!req.usuario)` del principio: si alguien invierte el orden, devuelve
un `401` que se entiende, en vez de explotar con *"cannot read properties
of undefined"*.

### ⚠️ El rol viaja dentro del token

Si le cambiás el rol a alguien en la base, **su token viejo sigue
diciendo el rol anterior hasta que vence**. Un admin degradado sigue
siendo admin un rato.

Es la contra de no guardar la sesión en el servidor — y es justo lo que
limita el access token corto: al refrescar, el rol se vuelve a leer de la
base.

---

## 9. Mapa: qué archivo hace qué

```
src/
├── models/
│   └── usuario.js            el password (hash), el rol, los refreshTokens
│
├── utils/
│   ├── hash.js               hashear() y comparar()          ← bcrypt
│   └── token.js              firmar() y verificar()          ← jsonwebtoken
│                             firmarRefresh() y verificarRefresh()
│
├── middlewares/
│   ├── proteger.js           ¿quién sos?     → 401
│   ├── exigir-rol.js         ¿podés?         → 403
│   ├── validar.js            ¿los datos están bien? → 400
│   └── manejar-errores.js    traduce los errores a códigos HTTP
│
├── validators/
│   └── auth.validator.js     las reglas del registro y del login
│
├── services/
│   └── auth.service.js       registrar, login, refresh, logout, logoutTodos
│                             ⭐ acá NO existe HTTP
│
├── controllers/
│   └── auth.controller.js    traduce HTTP ↔ service. Sin un solo `if`
│
└── routes/
    └── auth.routes.js        qué middlewares, en qué orden
```

### Por qué el service no sabe de HTTP

Mirá el controller:

```js
export const login = async (req, res, next) => {
    try {
        res.status(200).json(await authService.login(req.body))
    } catch (error) {
        next(error)
    }
}
```

**No hay un solo `if`.** No decide códigos de estado para los errores. El
service lanza el error con su `name` y su `status`, y
`manejar-errores.js` lo traduce — en **un solo lugar**.

Si cada controller decidiera sus códigos, el `401` estaría escrito en
quince archivos.

### Y `next(error)` no es `next()`

| | |
|---|---|
| `next()` | *"terminé, pasá al siguiente middleware"* — lo que hace `proteger` |
| `next(error)` | *"esto falló"*: Express **saltea todo** y va a `manejarErrores` |

💡 Dato: en **Express 5** (el que usamos) una función `async` que lanza
llega sola al manejador de errores, así que el `try/catch` ya no es
obligatorio. Lo escribimos igual porque es explícito y porque todos los
otros controllers lo tienen. En Express 4 **sí** era obligatorio: sin él,
la promesa rechazada se perdía y el cliente quedaba colgado.

---

## 10. Probalo vos en Postman

Hacelo en este orden. Las respuestas que figuran son las correctas.

### 1 · Registro → `201`

```
POST http://localhost:3098/api/auth/registro
Body → raw → JSON
```
```json
{ "nombre": "Ana Perez", "email": "ana@gmail.com", "password": "Secreta123" }
```

Mirá la respuesta: trae `accessToken` y `refreshToken`, y el usuario
**sin el password**.

### 2 · Registro otra vez con el mismo email → `409`

Lo frena el índice `unique` del modelo. No lo valida ningún `if` nuestro.

### 3 · Registro con contraseña floja → `400`

```json
{ "nombre": "Bob", "email": "bob@gmail.com", "password": "corta" }
```

Fijate que devuelve **los tres errores juntos**, no de a uno.

### 4 · Login → `200`

```json
{ "email": "ana@gmail.com", "password": "Secreta123" }
```

Guardate los dos tokens.

### 5 · Login con la contraseña mal → `401`

Y con un email que no existe → **el mismo 401, el mismo mensaje**.

### 6 · Perfil con token → `200`

```
GET http://localhost:3098/api/auth/perfil
Headers → Authorization: Bearer <tu accessToken>
```

### 7 · Perfil sin token → `401`

Y probá también **sin la palabra `Bearer`**: también `401`.

### 8 · Perfil con el token modificado → `401`

Cambiale **una letra** al token. La firma deja de cerrar.

### 9 · Pegá tu token en jwt.io

No es un request, pero es la prueba más importante de todas: **vas a leer
el payload sin ninguna clave**.

### 10 · Refresh → `200`

```
POST http://localhost:3098/api/auth/refresh
Body → raw → JSON
```
```json
{ "refreshToken": "<tu refreshToken>" }
```

⚠️ **Nada en Headers.** El refresh va en el **body**, no en
`Authorization`.

Compará el `refreshToken` que recibís con el que mandaste: **tienen que
ser distintos**.

### 11 · Refresh otra vez, con el MISMO de antes → `401`

Apretá Send de nuevo sin cambiar nada. Si da `200`, la rotación está
rota.

### 12 · Logout → `204`

```json
{ "refreshToken": "<el refreshToken NUEVO, el del paso 10>" }
```

### 13 · Refresh después del logout → `401`

### 14 · Perfil con el access token de antes → `200` ⚠️

**Sí: 200, después del logout.** Releé la sección 7.

> ⏱️ **Si te da `401` en vez de `200`**, no está mal: es que pasó más
> tiempo del que dura el access token (`JWT_EXPIRES` en el `.env`, hoy
> `60s`). Volvé al paso 4, saca tokens nuevos y hacé 12-13-14 seguido.

### 15 · Crear un producto siendo usuario común → `403`

```
POST http://localhost:3098/api/productos
Headers → Authorization: Bearer <tu accessToken>
Body → form-data → codigo, nombre, precio
```

Porque el rol por defecto es `usuario` y la ruta pide `admin` o
`vendedor`.

### 16 · Hacete admin y probá de nuevo → `201`

```js
db.usuarios.updateOne({ email: "ana@gmail.com" }, { $set: { rol: "admin" } })
```

⚠️ Con el token que **ya tenías** sigue dando `403`: el rol viaja dentro
del token. Hacé `/refresh` o volvé a loguearte, y ahí sí.

**Ese es el mejor experimento de toda la unidad.** Explica el payload, la
duración corta, y por qué el refresh lleva solo el `id`.

---

### Para no copiar y pegar tokens a mano

En el request de **Login**, pestaña **Scripts** → **Post-response**:

```javascript
const r = pm.response.json();
pm.environment.set("access", r.accessToken);
pm.environment.set("refresh", r.refreshToken);
```

Lo mismo en **Refresh**. Y después usás `{{access}}` y `{{refresh}}` en
todos los requests. Necesitás un Environment creado (arriba a la
derecha).

---

## 11. Los errores que vas a tener, y qué significan

| lo que ves | qué pasó |
|---|---|
| `500` y en la consola `Cannot read properties of undefined (reading 'push')` | falta `.select("+refreshTokens")`. **El registro anda y el login no**: `create()` aplica los `default`, `findOne()` respeta el `select: false` |
| `500` en el login y `Error: data and hash arguments required` | falta `.select("+password")`. `bcrypt.compare` recibió `undefined` |
| el login rechaza siempre, sin error | guardaste la contraseña sin hashear, o la hasheaste dos veces |
| `401` en todas las rutas con un token recién sacado | el header va `Authorization: Bearer <token>`, con la palabra y **un espacio** |
| `403` para todos, el admin incluido | `exigirRol` **sin los paréntesis** |
| `401` donde esperabas `403` | `exigirRol` quedó **antes** de `proteger` |
| reusar un refresh token devuelve `200` | falta el **`jti`** en `firmarRefresh` |
| `401 "Refresh token invalido"` al mandar el token que te parece correcto | fijate que no sea el **access** token: `/refresh` solo acepta el refresh, y los dos se parecen |
| `/refresh` da `401` siempre | ¿el refresh va en el **body**? No en Headers |
| `req.usuario` es `undefined` en el controller | falta `proteger` en esa ruta, o mezclaste `req.user` con `req.usuario` |
| el servidor no arranca: *"Falta JWT_SECRET"* | es **a propósito**: mejor que falle al arrancar que en el primer login |
| el rol que cambiaste no tiene efecto | está dentro del token hasta que vence. Refrescá |
| el login te devuelve el mismo token que el registro | no es un bug: mismo payload + mismo secreto + mismo segundo = mismo token |

---

## 12. Glosario

| término | qué es |
|---|---|
| **hash** | resultado de una función de una sola dirección. De la contraseña al hash sí, al revés no |
| **salt** | texto al azar que bcrypt agrega antes de hashear, y guarda dentro del hash. Hace que la misma contraseña dé hashes distintos |
| **rounds** | cuántas veces se repite el algoritmo. Cada +1 duplica el tiempo. Usamos 10 |
| **JWT** | JSON Web Token. Tres partes en base64: header, payload, firma |
| **payload** | los datos que lleva el token. **Se leen sin la clave** |
| **firma** | la prueba de que el payload no fue modificado. Necesita el secreto |
| **claim** | cada campo del payload. `iat`, `exp`, `jti` son claims estándar |
| **`iat`** | *issued at*: cuándo se emitió |
| **`exp`** | *expires*: cuándo vence |
| **`jti`** | *JWT ID*: identificador único del token |
| **Bearer** | *"el portador"*. El esquema del header `Authorization` |
| **access token** | el de vida corta, viaja en cada pedido |
| **refresh token** | el de vida larga, solo sirve para pedir un access nuevo |
| **rotación** | que cada refresh token sirva una sola vez |
| **autenticar** | establecer **quién** sos. Falla → `401` |
| **autorizar** | establecer **qué podés** hacer. Falla → `403` |
| **enumeración de usuarios** | deducir qué emails tienen cuenta a partir de las respuestas de la API |
| **`select: false`** | opción de Mongoose: el campo no viene en las consultas salvo que lo pidas con `+` |
| **`$pull`** | operador de MongoDB que saca de un array los elementos que coincidan |

---

## Lo que dejamos afuera a propósito

Nuestra versión es la **versión simple**, y conviene saber en qué se
diferencia de una de producción:

1. **Guardamos el refresh token tal cual.** Lo correcto es guardar su
   **hash**: si te filtran la base, los refresh tokens son usables. Es
   exactamente el mismo razonamiento que con las contraseñas.
2. **El array `refreshTokens` crece y nadie lo limpia.** En producción va
   una colección `sesiones` aparte, con un índice TTL de Mongo que borra
   los vencidos solo.
3. **El refresh token viaja en el body.** Lo más seguro es una cookie
   `httpOnly`, para que el JavaScript de la página no pueda leerlo.
4. **Falta recuperar contraseña y confirmar el mail.** Los dos se hacen
   con tokens de un solo uso enviados por mail.
