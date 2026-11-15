# Clase 06 — Si seguís la grabación del 04/11, leé esto primero

Después de esa clase los archivos se reorganizaron: los cinco archivos numerados que se
veían en pantalla se juntaron en **tres**, uno por cada Live Coding de la presentación.
**No se perdió nada**, pero los nombres cambiaron. Acá está el mapa.

---

## Qué archivo mirar

| En la pantalla del profe | En el repositorio | Dónde, exactamente |
|---|---|---|
| `00-crear-base.sql` | `00-crear-base.sql` | igual, no cambió |
| `01-cardinalidad-1aN.sql` | `live-coding-1-relaciones.sql` | sección **`01 — Cardinalidad 1:N`** (línea 21) |
| `02-cardinalidad-NaM.sql` | `live-coding-1-relaciones.sql` | sección **`02 — Cardinalidad N:M`** (línea 99) |
| `03-normalizacion.sql` | `live-coding-2-integridad-y-normalizacion.sql` | sección **`03 — Normalización`** (línea 25) |
| `04-insert-update-delete.sql` | `live-coding-3-insert-update-delete.sql` | sección **`04 — INSERT, UPDATE y DELETE`** (línea 23) |
| `05-ejercicio-escuela.sql` | `ejercicio-escuela.sql` | todo el archivo |

Los números viejos quedaron como **título de sección adentro** de cada archivo nuevo, así
que si buscás `01 —` o `03 —` con `Ctrl+F` caés justo donde estabas.

Los tres archivos nuevos están **dos veces**:

- en la **raíz** de `6/` → resueltos, es lo que se proyectó en clase
- en **`6/inicio/`** → los mismos con `-- TODO:`, para resolverlos vos

---

## ⚠️ Ojo con esto: los nombres de las tablas también cambiaron

Esto es lo que más confunde. Si copiás una línea de la pantalla y la pegás en el archivo del
repositorio, **te va a dar `ERROR 1054: Unknown column`**.

| En la grabación | En el repositorio |
|---|---|
| `autor`, `libro` | `Autores`, `Libros` |
| `alumno`, `materia`, `inscripcion` | `Alumnos`, `Materias`, `Inscripciones` |
| `esc_alumno`, `esc_materia` | `Alumnos`, `Materias` |
| `idautor`, `idalumno`, `idmateria` | `id_autor`, `id_alumno`, `id_materia` |

Las del repositorio son las del apunte de la clase: **tabla en plural con mayúscula inicial,
y las claves con guion bajo** (`id_autor`). Es la convención que vamos a usar de acá en
adelante.

**La regla práctica:** no mezcles. Trabajá con los nombres del repositorio de punta a punta.
Si una consulta te da `ERROR 1054`, lo primero que tenés que revisar es si escribiste
`idalumno` donde va `id_alumno`.

---

## Hay cosas en el repositorio que no estaban en pantalla

Se agregaron después, y son parte de la clase. No te confundas si no las reconocés:

- En `live-coding-2-integridad-y-normalizacion.sql`: las tres variantes de
  **`ON DELETE`** (`RESTRICT`, `CASCADE`, `SET NULL`), cada una con una tabla hija que
  demuestra qué pasa al borrar el padre.
- En `live-coding-3-insert-update-delete.sql`: el **`UPDATE` con `JOIN`** para convertir una
  columna de texto en una clave foránea, y la comparación **`DELETE` contra `TRUNCATE`**.

---

## Cómo correrlos

Todos arrancan creando la base si no existe, y se pueden correr **en cualquier orden y las
veces que quieras**: no hace falta haber hecho el anterior.

```bash
mysql -u root < 00-crear-base.sql
```

```bash
mysql -u root < live-coding-1-relaciones.sql
```

Si algo quedó raro y querés empezar de cero, descomentá las dos últimas líneas de
`00-crear-base.sql` (borran y recrean la base `modelado`) y corrélo otra vez.

---

## Los errores que **tienen** que aparecer

Varios archivos provocan errores a propósito: son parte de lo que se explica. Si ves alguno
de estos, está funcionando bien.

| código | cuándo aparece | qué demuestra |
|---|---|---|
| **1452** | insertás un hijo cuyo padre no existe | integridad referencial |
| **1451** | borrás un padre que tiene hijos | la FK protege los datos (`RESTRICT`) |
| **1062** | email repetido, o inscribís dos veces al mismo | `UNIQUE` |
| **1830** | `ON DELETE SET NULL` sobre una columna `NOT NULL` | la columna tiene que aceptar `NULL` |
| **1054** | `Unknown column` | **mezclaste los nombres viejos con los nuevos** |

El resto del detalle está en `INDICE.md`, en esta misma carpeta.
