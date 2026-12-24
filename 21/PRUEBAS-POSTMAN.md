# Pruebas del back — sin tocar el front

Al terminar el bloque 2 el back ya anda solo. Esto se prueba con Postman (o
Thunder Client, o curl) **antes** de escribir una línea de React.

**Base:** `http://localhost:3099/api`

---

## Paso 0 — conseguir un `productoId`

Todo lo demás necesita el id de un producto. Sale de Mongo:

```
GET http://localhost:3099/api/productos
```

Copiá el `_id` de cualquiera. Se ve así:

```json
[
  { "_id": "6b2c1714d325a8bca5c2b74f", "nombre": "Agua mineral 2L", "precio": 1800, ... }
]
```

👉 **Guardalo**, lo vas a pegar en todos los `POST`.

---

## 1 — Crear una venta

```
POST http://localhost:3099/api/ventas
```

Body → raw → **JSON**:

```json
{
  "productoId": "PEGAR_EL_ID_ACA",
  "cantidad": 3
}
```

**Esperado: `201`**

```json
{
  "id": "sbLjcYxGP4LYDeceEoFt",
  "productoId": "6b2c1714d325a8bca5c2b74f",
  "nombreProducto": "Agua mineral 2L",
  "cantidad": 3,
  "precioUnitario": 1800,
  "total": 5400,
  "entregada": false,
  "fecha": "2026-12-23T19:25:26.715Z"
}
```

👉 **Andá a la consola de Firebase: el documento está ahí.**
👉 **Copiá el `id` de la respuesta**, lo vas a usar en el 5 y el 6.

Fijate que vos no mandaste ni el nombre, ni el precio, ni el total: los puso el
servidor buscando el producto en Mongo.

---

## 2 — El total lo calcula el servidor

El mismo `POST`, pero mintiéndole el total:

```json
{
  "productoId": "PEGAR_EL_ID_ACA",
  "cantidad": 2,
  "total": 1
}
```

**Esperado: `201`, y el `total` es `3600`** (o lo que dé el precio × 2), **no `1`**.

> El `total` que manda el cliente ni se lee. Nunca confíes en un precio que
> viene de afuera.

---

## 3 — Listar

```
GET http://localhost:3099/api/ventas
```

**Esperado: `200`** y un array con las dos ventas, **la última primero**. Ese
orden es el `orderBy("fecha", "desc")`.

---

## 4 — Filtrar las no entregadas

```
GET http://localhost:3099/api/ventas?pendientes=true
```

**Esperado: `200`.** Por ahora están las dos (ninguna se entregó todavía).
Volvé acá después del paso 5.

---

## 5 — Marcar como entregada

```
PATCH http://localhost:3099/api/ventas/EL_ID_DE_LA_VENTA/entregar
```

**Sin body.** No hay nada que mandar: la operación es una sola cosa.

**Esperado: `200`** y la venta con `"entregada": true`.

👉 **Mirá la consola de Firebase: el campo cambia en vivo.**
👉 Repetí el paso 4: **esa venta ya no aparece.** Eso es el `where`.

---

## 6 — Borrar

```
DELETE http://localhost:3099/api/ventas/EL_ID_DE_LA_VENTA
```

**Esperado: `200`**

```json
{ "mensaje": "Venta eliminada", "id": "sbLjcYxGP4LYDeceEoFt" }
```

**Mandalo otra vez** → **`404`**, `"No existe esa venta"`.

> `deleteDoc` de Firestore no se queja si el id no existe. El 404 sale porque el
> service pregunta antes.

---

## Los errores, que también hay que probar

| Request | Body | Esperado |
|---|---|---|
| `POST /ventas` | `{ "cantidad": 3 }` | **400** · "Elegi un producto y una cantidad de 1 o mas" |
| `POST /ventas` | `{ "productoId": "...", "cantidad": 0 }` | **400** · lo mismo |
| `POST /ventas` | `{ "productoId": "507f1f77bcf86cd799439011", "cantidad": 1 }` | **400** · "No existe ningun producto con el id..." |
| `PATCH /ventas/nada/entregar` | — | **404** |
| `GET /ventas/algo` | — | **404** · esa ruta no existe |

⚠️ El tercero es el interesante: **lo rechazó Mongo, no Firestore.** El id tiene
forma de ObjectId pero no existe ningún producto con ese id. Firestore nunca se
enteró.

⚠️ Los dos primeros los rechaza el `if` del controller. **Firestore no valida
nada**: si no estuviera ese `if`, guardaría `{ cantidad: "pizza" }` sin chistar.

---

## Lo mismo en curl

Si preferís la terminal (PowerShell, usando `curl.exe`):

```powershell
curl.exe -s http://localhost:3099/api/productos
```

```powershell
curl.exe -s -X POST http://localhost:3099/api/ventas -H "Content-Type: application/json" -d "{\"productoId\":\"PEGAR_ID\",\"cantidad\":3}"
```

```powershell
curl.exe -s http://localhost:3099/api/ventas
```

```powershell
curl.exe -s -X PATCH http://localhost:3099/api/ventas/PEGAR_ID_VENTA/entregar
```

```powershell
curl.exe -s -X DELETE http://localhost:3099/api/ventas/PEGAR_ID_VENTA
```

---

## Si algo falla

| Síntoma | Qué pasó |
|---|---|
| El `POST` queda colgado y no vuelve nunca | La base de Firestore no está creada: `PERMISSION_DENIED on the service` en la consola del servidor |
| `Missing or insufficient permissions` | Las reglas de Firestore están cerradas |
| **404** en `/api/ventas` | Faltan las dos líneas de `ventaRoutes` en `index.js` |
| **500** "No se pudieron traer las ventas" | Mirá la consola del servidor: ahí está el error de verdad |
| `Cannot read properties of undefined (reading 'toDate')` | Hay un documento viejo sin `fecha`. Borralo desde la consola de Firebase |
