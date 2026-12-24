# Clase 21 — Firestore: las ventas en otra base

Hoy le agregamos una **segunda base de datos** a la misma API.

**Los productos siguen en MongoDB. Las ventas van a Firestore.** Y el front no se
entera de nada: le pega a `/api/ventas` igual que a `/api/productos`.

---

## Las dos ideas de hoy

**1. Un segundo origen de datos en el mismo servicio.**
`config/firebase.js` cumple el mismo papel que `config/db.js`: inicializar una
vez y exportar para todo el proyecto. Pero lo que exporta **no son modelos**. Es
un objeto (`dbFirebase`) que hay que pasarle a cada función de Firestore, una por
una. No hay esquema, no hay `required`, no hay validación.

**2. El CRUD de Firestore.** Cada función tiene su equivalente en lo que ya sabés:

| Firestore | Lo que ya conocés |
|---|---|
| `addDoc` | `Modelo.create()` |
| `getDoc` | `Modelo.findById()` |
| `getDocs` | `Modelo.find()` |
| `updateDoc` | `findByIdAndUpdate()` — toca **solo** los campos que mandás |
| `deleteDoc` | `findByIdAndDelete()` |
| `where` | `WHERE` de SQL |
| `orderBy` | `ORDER BY` de SQL |

---

## Para arrancar

Hacen falta **tres terminales**.

**Mongo:**

```powershell
mongod
```

**La API** (`proyecto-api/`):

```powershell
npm install
```

```powershell
npm run seed
```

```powershell
npm run dev
```

**El front** (`proyecto-react/`):

```powershell
npm install
```

```powershell
npm run dev
```

Y copiá los dos `.env.example` a `.env`.

📄 **Los seis valores de Firebase están en [`CREDENCIALES-FIREBASE.md`](CREDENCIALES-FIREBASE.md)**,
listos para copiar y pegar. Ese archivo también explica de dónde salen y por qué
una "credencial" puede estar en un `.md` sin drama.

Si ya tenías un proyecto de Firebase de la clase 13, el mismo `.env` te sirve:
son los mismos seis nombres.

---

## Lo que ya viene hecho

| Qué | Por qué |
|---|---|
| `api/.../venta.controller.js` y `venta.routes.js` | Son el molde de la clase 20 con otro nombre |
| `cliente/.../hooks/ventas/` (los cuatro) | Copia literal de los de productos |
| `api/.../firestore-sin-internet.js` | Plan B si se cae el wifi. No lo abras |

⚠️ El controller está pero `index.js` **todavía no lo importa**, así que el
servidor arranca igual. **Abrilo y mirá qué funciones le pide al service**: eso
es exactamente lo que vas a escribir.

---

## Los pasos de la clase

1. Pegar los seis valores de Firebase en el `.env` de la API — están en
   [`CREDENCIALES-FIREBASE.md`](CREDENCIALES-FIREBASE.md).
2. Agregar las seis líneas de Firebase al final de `src/config/config.js`.
3. Escribir `src/config/firebase.js` — `initializeApp` y `getFirestore`.
4. Levantar el servidor: **arranca igual aunque las credenciales estén mal.**
5. Escribir `src/services/venta.service.js`: `COLECCION`, `aObjeto`, `buscar`,
   `crear`, `listar`, `marcarEntregada`, `eliminar`.
6. Agregar las dos líneas de `ventaRoutes` en `src/index.js`.
7. **Probar todo el back en Postman**, con la consola de Firebase al lado —
   los pasos están en [`PRUEBAS-POSTMAN.md`](PRUEBAS-POSTMAN.md). El back tiene
   que andar entero **antes** de tocar React.
8. Escribir `src/pages/Ventas.jsx` en el front.
9. Agregar las tres líneas de la pestaña en `src/App.jsx`.

---

## El snapshot no es el documento

Esta es la parte que más cuesta. `getDoc` y `getDocs` **no devuelven tus datos**:
devuelven un *snapshot*, que es una cajita con los datos adentro.

| Si escribís | Pasa esto |
|---|---|
| `console.log(snap)` | un objeto enorme, sin tus campos a la vista |
| `snap.data()` | ✅ ahí están los datos |
| `snap.data().id` | `undefined` — el id **no está** adentro |
| `snap.id` | ✅ ahí está el id |
| `if (snap.exists)` | `true` **siempre** — es una función: `snap.exists()` |
| `snapshot.map(...)` | explota — el array es `snapshot.docs` |
| mandar `fecha` al JSON | llega `{seconds, nanoseconds}` — usá `.toDate()` |

Por eso en el service hay un `aObjeto` arriba de todo: para hacer esto una sola
vez y no en cada lectura.

---

## Firestore no valida nada

En Mongo, el modelo rechazaba un precio negativo. Acá no hay modelo: si mandás
`{ cantidad: "pizza" }`, Firestore lo guarda y no dice nada.

Por eso el controller tiene un `if` que productos no necesitaba:

```js
if (!productoId || !cantidad || Number(cantidad) < 1) {
    return res.status(400).json({ error: "Elegi un producto y una cantidad de 1 o mas" });
}
```

**Sin esquema, validar es tu trabajo.**

---

## El total lo calcula el servidor

Mirá `crear` en el service: busca el producto en Mongo, toma **el precio de
Mongo** y multiplica. Si el front manda un `total`, no lo leemos.

Probalo con Postman: mandá `{ "productoId": "...", "cantidad": 2, "total": 1 }` y
fijate qué total quedó guardado.

**Nunca confíes en un precio que viene del cliente.**

---

## Cómo sabés que anda

**En Postman:**

| Probá | Tiene que pasar |
|---|---|
| `POST /api/ventas` con `productoId` y `cantidad: 3` | **201**, y el documento aparece en la consola de Firebase |
| El mismo `POST` con `"total": 1` agregado | el total es el que calculó el servidor |
| `POST` con un `productoId` inventado | **400** — lo rechazó Mongo, no Firestore |
| `POST` con `cantidad: 0` | **400** del `if` del controller |
| `GET /api/ventas` | ordenadas por fecha, la última primero |
| `GET /api/ventas?pendientes=true` | las entregadas no aparecen |
| `DELETE /api/ventas/:id` dos veces | **200** y después **404** |

**En el navegador, pestaña Ventas:**

| Probá | Tiene que pasar |
|---|---|
| Elegir un producto, cantidad 5, Registrar | aparece primera en la lista, con el total calculado |
| Registrar sin elegir producto | el error en rojo, en la pantalla |
| Botón **Entregar** | aparece el ✅, sin recargar, y el campo cambia en Firebase |
| Botón **Borrar** | la fila se va y el documento desaparece de Firebase |
| Cambiar el nombre de un producto y volver a Ventas | **las ventas viejas siguen con el nombre viejo** — eso no es un bug, está explicado en el cierre |

---

## Si algo no anda

| Síntoma | Qué pasó |
|---|---|
| El servidor arranca bien pero el primer `POST` falla | Las credenciales están mal. **El error aparece recién en la primera operación**, no al arrancar |
| `Missing or insufficient permissions` | Las **reglas** de Firestore están cerradas. Consola → Firestore → Reglas → `allow read, write: if true` |
| `PERMISSION_DENIED on the service` y el `POST` queda colgado | La base de Firestore **no está creada todavía**. No es lo mismo que lo de arriba |
| `The query requires an index` | Pusiste un `where` y un `orderBy` sobre campos distintos. Firestore pide un índice compuesto; el error trae el link |
| `Cannot read properties of undefined (reading 'toDate')` | El documento no tiene `fecha`. Lo guardaste antes de agregar `Timestamp.now()` |
| La venta llega sin `id` | Te falta `id: snap.id`. El id no está adentro de `data()` |
| `snapshot.map is not a function` | El array es `snapshot.docs` |
| `exists` da `true` siempre | Es `snap.exists()`, con paréntesis |
| `Rendered fewer hooks than expected` | Un `if` con `return` quedó **antes** de algún hook. Van todos después |

---

## Sin internet

Si se cae el wifi, el proyecto trae `src/config/firestore-sin-internet.js`: las
mismas funciones guardando en memoria. En `venta.service.js` comentás el import
de `"firebase/firestore"` y descomentás el de abajo. **El resto del código no se
toca.**

Los datos se pierden al reiniciar el servidor, y no vas a ver nada en la consola
de Firebase. Todo lo demás funciona igual.

---

## Ejercicio

**Mini-servicio de notas con Firestore**, en un proyecto nuevo y propio:

1. Creá un proyecto en la consola de Firebase y habilitá Firestore.
2. Configurá tu `.env` y armá el `firebase.js` de inicialización.
3. Escribí `crearNota`, `listarNotas`, `actualizarNota` y `eliminarNota`.
4. Agregá una consulta con `where('completada', '==', false)`.
5. **Confirmá que `.env` está en tu `.gitignore` antes de cualquier commit.**

⚠️ **El paso 1 lleva tiempo** (cuenta de Google, crear el proyecto, abrir las
reglas). Hacelo con anticipación, no la noche antes.
