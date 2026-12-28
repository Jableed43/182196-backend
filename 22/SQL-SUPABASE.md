# El SQL de la clase 22 — para pegar en el SQL Editor de Supabase

Todo esto se corre **una vez**, en el panel de Supabase → **SQL Editor** → *New query* → *Run*.

---

## Paso 1 · La tabla

```sql
create table todos (
  id bigint generated always as identity primary key,
  task text not null,
  completada boolean not null default false
);
```

Los tres campos que pide el apunte: `id`, `task`, `completada`.

> La tabla también se puede crear desde **Table Editor** con el mouse. En vivo es
> más rápido el SQL y además se ve qué es cada cosa.

---

## Paso 2 · RLS y la policy de lectura — **el bloque del apunte, literal**

```sql
-- Habilitar Row Level Security
alter table "todos" enable row level security;

create policy "Allow anonymous access"
on todos
for select
to anon
using (true);

-- Sumar la tabla a la publicación que Realtime escucha
alter publication supabase_realtime
add table todos;
```

**El orden importa**: primero RLS y la policy, después la publicación.
Sumar la tabla sola no alcanza: la suscripción se conecta y no recibe nada.

---

## Paso 3 · ⚠️ Las dos policies que el apunte NO tiene

El bloque de arriba da permiso **solo para `select`**. Con eso la pantalla
**lee** la lista, pero el formulario no puede guardar y el botón Completar no
puede actualizar: las dos operaciones vuelven con error de RLS.

```sql
create policy "Allow anonymous insert"
on todos
for insert
to anon
with check (true);

create policy "Allow anonymous update"
on todos
for update
to anon
using (true);
```

> 🗣️ **Esto es material de clase, no un parche.** Es la demo de que RLS es lo
> único que protege la tabla: con la `anon key` en el navegador, lo que podés
> hacer es exactamente lo que las policies dicen, ni una operación más.
>
> Si querés el momento completo, corré el paso 2, probá el formulario, mostrá
> el error en pantalla, y recién ahí corré el paso 3.

---

## Paso 4 · Opcionales (no hacen falta para la clase)

Verificado el 28/12 contra Supabase real: estas dos cosas **no** vienen como uno espera.

### El `old` del payload trae solo la clave primaria

```sql
alter table todos replica identity full;
```

Sin esto, un `UPDATE` llega con `"old": { "id": 1 }` y nada más — no la fila anterior,
aunque el apunte diga que sí. El código de la clase solo usa `payload.old.id`, así que
**no hace falta correrlo**. Está acá por si alguien pregunta.

### Borrar desde la pantalla

```sql
create policy "Allow anonymous delete"
on todos for delete to anon using (true);
```

⚠️ **Sin esta policy, un `delete` devuelve `204 No Content` — "salió bien" — y la fila
sigue ahí.** No tira error, a diferencia del `insert`. Si algún día un borrado "anda" pero
el dato no se va, mirá las policies.

---

## Vaciar la tabla sin borrarla

```sql
truncate todos restart identity;
```

Deja la tabla, las policies y la publicación como están, pero sin filas y con los `id`
arrancando de 1 otra vez. Es lo que conviene correr **justo antes de la clase**.

---

## Para volver a empezar

```sql
drop table if exists todos;
```

Borra la tabla, sus policies y la saca de la publicación. Después se vuelve
desde el paso 1.

---

## Verificar que quedó bien

```sql
-- ¿Está la tabla en la publicación que Realtime escucha?
select tablename
from pg_publication_tables
where pubname = 'supabase_realtime';

-- ¿Qué policies tiene?
select policyname, cmd
from pg_policies
where tablename = 'todos';
```

La primera consulta tiene que devolver `todos`.
La segunda, tres filas: `SELECT`, `INSERT` y `UPDATE`.
