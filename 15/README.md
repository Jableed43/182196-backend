# Clase 15 — Autenticación: bcrypt + JWT

Hasta hoy cualquiera con la URL podía borrar un producto. La API no tenía forma
de saber **quién** estaba del otro lado.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [auth-jwt/](auth-jwt) | **el kit para tu propio proyecto**: 5 archivos genéricos + guía de 5 pasos |
| [auth-jwt/LEEME.md](auth-jwt/LEEME.md) | cómo enchufarlo, la tabla de respuestas verificadas, y los 8 errores típicos |
| [../16/COMO-FUNCIONA-LA-AUTENTICACION.md](../16/COMO-FUNCIONA-LA-AUTENTICACION.md) | **la explicación larga y completa**, con las pruebas en Postman en orden |

El proyecto de la clase (`tienda-api`) sigue en la carpeta **12**: es el único
que avanza de clase en clase.

## El problema de hoy, en tres frases

Son **tres problemas distintos** y hoy se resuelven los tres:

| | La pregunta | La herramienta |
| :-- | :--- | :--- |
| **hashing** | ¿cómo guardo una contraseña sin guardarla? | bcrypt |
| **autenticación** | ¿quién sos? | el JWT |
| **autorización** | ¿qué podés hacer? | el rol |

Mezclarlos es lo que hace que la unidad parezca enorme. Separados, cada uno es
un archivo.

## La idea de hoy, en un dibujo

```
  REGISTRO                          LOGIN
  password ──[ bcrypt ]──► hash     password ──[ bcrypt.compare ]──► ¿coincide?
                            │                                            │
                            ▼                                            ▼
                          Mongo                              el servidor FIRMA un token
                                                                         │
                                                                         ▼
  CADA PEDIDO SIGUIENTE:  Authorization: Bearer <token>  ──[ proteger ]──► req.usuario
```

**Nunca se guarda la contraseña**: se guarda un hash, un texto del que no se
puede volver atrás. En el login no se compara el texto: se vuelve a hashear lo
que escribió el usuario y se comparan los hashes.

## Lo que hay que entender

**El token NO está encriptado.** Pegá uno en [jwt.io](https://jwt.io) y vas a
leer el contenido entero, sin la clave: las dos primeras partes son JSON en
base64. La firma **no esconde, garantiza** — garantiza que nadie lo modificó.

Por eso en el payload va el `id`, el `email` y el `rol`, y nada privado. Nunca
la contraseña, nunca el hash.

## ⭐ `proteger` va primero. Siempre primero.

```js
router.post("/", proteger, subida.single("imagen"), validarCrear, validar, controller.crear);
//               └ rechaza acá ┘
```

Si lo ponés después de Multer, un desconocido puede subir un archivo de 5 MB a
tu servidor y **recién después** recibir el 401. El archivo ya viajó, ya ocupó
memoria, y si llegó al storage ya te costó plata.

La regla: **el middleware más barato y más excluyente, primero.**

## Los códigos de hoy

| | Cuándo |
| :-- | :--- |
| **201** | registro OK · devuelve el usuario **sin el hash**, y el token |
| **400** | la contraseña no cumple el mínimo · lo frena la validación, no bcrypt |
| **401** | *no sé quién sos*: falta el token, está mal, venció · o el login falló |
| **403** | *sé quién sos, y no podés*: token válido, rol insuficiente |
| **409** | el email ya tiene cuenta · lo frena el índice `unique` |

**401 y 403 no son lo mismo**, y es la distinción que más se confunde:
401 es **identidad**, 403 es **permiso**.

## Dos detalles que parecen bugs y no lo son

**El login devuelve el mismo token que el registro.** Mismo payload + mismo
secreto + mismo segundo = mismo token. El JWT es determinista.

**El rol que cambiaste en la base no tiene efecto.** El rol viaja **dentro** del
token: el token viejo sigue diciendo el rol anterior hasta que vence. Es el
mejor experimento de la unidad — hacete admin en la base, seguí recibiendo
`403` con el token viejo, pedí uno nuevo, y recién ahí pasa.

## Las tres cosas para llevarse

1. **La contraseña no se guarda nunca.** Se guarda un hash, y el salt va
   adentro del hash: la misma contraseña da hashes distintos cada vez. Nunca se
   compara con `===`.
2. **El token no es un secreto: es una credencial firmada.** Cualquiera lo lee.
   El secreto es `JWT_SECRET`, y con él se puede fabricar un token de admin.
3. **Autenticar no es autorizar.** Dos middlewares, dos códigos HTTP.

## Las dos trampas que más tiempo hacen perder

| síntoma | causa |
| :--- | :--- |
| **`500` en el login con la contraseña correcta**, y el log dice `data and hash arguments required` | falta el **`.select("+password")`** en el `findOne`. El hash viene `undefined` y `bcrypt.compare` lanza |
| **`401` en todas las rutas con un token recién sacado** | el header va `Authorization: Bearer <token>`: con la palabra `Bearer` **y un espacio** |

El resto está en [auth-jwt/LEEME.md](auth-jwt/LEEME.md).

## Versiones

Probado con **bcrypt 6.0.0**, **jsonwebtoken 9.0.3**, mongoose 9, Node 24,
Windows. Si en otra máquina bcrypt te pide herramientas de C++, el reemplazo es
`bcryptjs`: misma API, todo en JavaScript, más lento. Cambiás el import y nada
más.
