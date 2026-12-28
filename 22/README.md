# Clase 22 — Supabase Realtime: la base avisa sola

Hasta hoy, para enterarte de que algo cambió tenías que **volver a preguntar**:
recargar, o hacer otro `fetch`. Hoy la base de datos **te avisa**.

Y la pantalla que hacemos es la primera que **no pasa por tu API**: el navegador
habla con Postgres directo.

---

## Las dos ideas de hoy

**1. Un canal, un listener y `.subscribe()`.**

```js
const canal = supabase
  .channel("todos-changes")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "todos" },
    (payload) => console.log("Cambio detectado:", payload),
  )
  .subscribe();
```

Cuando alguien inserta, actualiza o borra una fila de `todos`, esa función se
ejecuta sola. El `payload` trae:

| Campo | Qué trae |
|---|---|
| `eventType` | `"INSERT"`, `"UPDATE"` o `"DELETE"` |
| `new` | la fila nueva |
| `old` | ⚠️ **solo la clave primaria**, no la fila entera |

**2. Del lado de la base hay que habilitarlo, y el orden importa.**

Una tabla nueva no emite nada. Hacen falta tres cosas, **en este orden**:

1. `enable row level security` sobre la tabla.
2. Una policy que permita la operación.
3. Sumar la tabla a la publicación `supabase_realtime`.

Si sumás la tabla a la publicación **sin** la policy, la suscripción se conecta
sin dar ningún error… y no llega nada nunca. Está todo en
[SQL-SUPABASE.md](SQL-SUPABASE.md).

### ⚠️ Dos cosas que el apunte dice mal

**1. El `old` no trae la fila anterior.** En un `UPDATE` llega solo la clave primaria:

```json
{ "eventType": "UPDATE", "new": { "id": 1, "task": "...", "completada": true }, "old": { "id": 1 } }
```

Así que `payload.old.task` da `undefined`. Es el `replica identity` de Postgres, que por
defecto es solo la PK. Si alguna vez necesitás el valor viejo completo:
`alter table todos replica identity full;`

**2. Un `delete` sin policy devuelve éxito y no borra nada.** Con RLS prendido y sin policy
de `delete`, la API contesta **204 No Content** — "salió bien" — y la fila sigue ahí. Sin
error en ningún lado. El `insert` sí te avisa; el `delete` no.

---

## Antes de arrancar: el proyecto de Supabase

1. Entrá a [supabase.com](https://supabase.com) y creá un proyecto (es gratis).
   Si ya tenés el de la clase 13, sirve el mismo.
2. Abrí **SQL Editor → New query**, pegá y corré lo de
   [SQL-SUPABASE.md](SQL-SUPABASE.md). Son tres pasos.
3. Andá a **Project Settings → Data API** y copiá dos datos:

| En el panel de Supabase | En tu `.env` |
|---|---|
| Project URL | `VITE_SUPABASE_URL` |
| **Publishable key** (`sb_publishable_...`) | `VITE_SUPABASE_KEY` |

> **Son los mismos dos datos de la clase 13**, donde se llamaban `SUPABASE_URL`
> y `SUPABASE_KEY`. Cambia el prefijo porque ahora viven en el **front**: en
> Vite, toda variable que llegue al navegador tiene que empezar con `VITE_`.

> ⚠️ **Ojo: en la clase 13 era al revés.** Ahí, para subir imágenes, va la clave
> **secreta** (`sb_secret_...`). Hoy va la **publicable**. No es contradicción: depende de
> dónde corre el código.
>
> | | Clase 13 (Storage) | Clase 22 (Realtime) |
> |---|---|---|
> | Dónde corre | en el **servidor** | en el **navegador** |
> | Qué clave | `sb_secret_...` | `sb_publishable_...` |
> | Por qué | nadie la ve, y saltea RLS a propósito | la ve cualquiera, y RLS la frena |
>
> **La secreta no puede ir nunca en el front**: termina en el bundle de Vite y le da a
> cualquiera que abra F12 permiso total sobre tu base.

> **¿La clave va en el navegador? ¿No es inseguro?**
> Es pública **a propósito** — se llama `anon` y cualquiera la ve con F12. Lo
> que protege la tabla no es la clave: es **RLS**. Si no corrés el
> `enable row level security`, esa tabla es de todos.

---

## Para arrancar

Hacen falta **tres terminales**.

**Mongo:**

```powershell
mongod
```

**La API** (no se toca en toda la clase, pero las otras tres pantallas la
necesitan):

```powershell
cd proyecto-api
npm install
```

```powershell
Copy-Item .env.example .env
```

Completá el `.env` con lo de siempre (Mongo, Firebase de la clase 21) y:

```powershell
npm run seed
```

```powershell
npm run dev
```

**El front:**

```powershell
cd proyecto-react
npm install
```

```powershell
Copy-Item .env.example .env
```

Completá `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY`, y después:

```powershell
npm run dev
```

---

## Lo que ya viene escrito

En `proyecto-react/src/hooks/tareas/` están los tres hooks del CRUD:

- `useFetchTareas.jsx` — el `select`
- `useCrearTarea.jsx` — el `insert`
- `useCompletarTarea.jsx` — el `update`

Es el mismo molde de la clase 20 con otra sintaxis. No hace falta escribirlos.

> Si abrís el proyecto y ves que esos archivos importan
> `../../config/supabase`, que todavía no existe: está bien. Nadie los importa
> todavía, así que Vite ni los mira.

---

## Lo que escribimos hoy

| Archivo | Qué es |
|---|---|
| `src/config/supabase.js` | el cliente, dos datos |
| `src/config/config.js` | las dos variables nuevas |
| `src/hooks/tareas/useRealtimeTareas.jsx` | ⭐ la suscripción |
| `src/pages/Tareas.jsx` | la pantalla |
| `src/App.jsx` | la cuarta pestaña |

Las versiones terminadas están en `archivos-sueltos/frontend/`, y el proyecto
completo en `solucion/`.

---

## La trampa de hoy

En el callback de la suscripción, el `setTareas` va **con función adentro**:

```js
setTareas((tareas) => [...tareas, payload.new]);
```

No es estilo. Ese callback se escribió **una sola vez**, cuando se abrió el
canal, y se quedó con la lista de ese momento adentro. Si escribís
`setTareas([...tareas, payload.new])` estás usando una lista vieja y se te borra
todo lo que haya pasado después.

---

## La prueba de que anda

Abrí la pantalla de **Tareas** en **dos pestañas** del navegador.

1. Escribí una tarea en una. Tiene que aparecer en la otra **sin recargar**.
2. Tocá **Completar** en la segunda. El ✅ tiene que aparecer en la primera.
3. Andá al **Table Editor** de Supabase e insertá una fila a mano. También
   aparece — y ahí no había ningún navegador del otro lado.

Si no pasa nada: mirá la consola. Si no hay error pero tampoco llega nada, lo
más probable es que falte la policy o la publicación. Volvé a
[SQL-SUPABASE.md](SQL-SUPABASE.md) y corré las consultas de verificación del
final.

---

## El ejercicio

1. Creá un proyecto en Supabase y la tabla `todos` con `id`, `task` y
   `completada`.
2. Habilitá RLS, agregá una policy de lectura y sumá la tabla a
   `supabase_realtime`.
3. Desde el frontend, suscribite con `event: "*"` y actualizá la lista según el
   `payload`.
4. Abrí la app en dos pestañas y confirmá que crear una tarea en una aparece en
   la otra sin recargar.

**Para ir más lejos:** agregá el botón de borrar. El `if` del `DELETE` ya está escrito en
el hook, pero falta la policy de `delete` en la base y el hook que lo llama. **Ojo con el
204:** si te olvidás la policy, el borrado te va a decir que salió bien y la fila va a
seguir ahí.

---

## Para pensar

- ¿Qué avisa un cliente suscripto que un `fetch` tradicional no puede?
- ¿Qué dos pasos son obligatorios en la base antes de que una suscripción reciba
  algo?
- ¿Qué contiene el `payload`?
- La maqueta ahora tiene **tres bases**: Mongo, Firestore y Postgres. ¿Por qué
  Tareas no pasa por la API y las otras tres sí?
