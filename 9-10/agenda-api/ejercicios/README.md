# Ejercicios de consultas — Mongoose

Doce consultas para practicar. Se corrigen solas.

## Cómo se hace

Una vez, para dejar la base en un estado conocido:

```bash
npm run seed
```

Abrí `ejercicios/consultas.js`: cada ejercicio es una función con un `TODO`. Escribí la
consulta y **devolvela** con `return`. No imprimas nada.

Cuando quieras ver cómo vas:

```bash
node ejercicios/verificar.js
```

Te dice, uno por uno, si está bien, si está mal (y qué esperaba) o si todavía no lo hiciste.
Podés correrlo las veces que quieras. Si dejaste la base hecha un desastre, `npm run seed` y
arranca de nuevo.

## Los datos

6 contactos y 3 grupos:

| Contacto | Ciudad | Edad | Grupo |
| :--- | :--- | --: | :--- |
| Ana Gómez | rosario | 28 | familia |
| Bruno Díaz | rosario | 35 | trabajo |
| Carla Ruiz | cordoba | 41 | trabajo |
| Diego Sosa | cordoba | 22 | facultad |
| Elena Paz | mendoza | 30 | familia |
| Franco Lell | rosario | 26 | familia |

## Lo que se practica

| # | Ejercicio | Qué se usa |
| --: | :--- | :--- |
| 1 | todos | `find()` |
| 2 | de rosario | filtro `{ campo: valor }` |
| 3 | de rosario y mayores de 27 | dos condiciones (AND) + `$gt` |
| 4 | desde 30 años | `$gte` |
| 5 | entre 25 y 40 | `$gte` + `$lte` juntos |
| 6 | los tres primeros por nombre | `.sort()` + `.limit()` |
| 7 | sólo nombre y email | `.select()` y cómo sacar el `_id` |
| 8 | uno por email | `findOne()` |
| 9 | cuántos de cordoba | `countDocuments()` |
| 10 | los que no son de rosario | `$ne` |
| 11 | de rosario o mendoza | `$in` |
| 12 | todos con su grupo | `.populate()` |

## Tres cosas que te van a morder

- **Falta el `await`.** Sin él no devolvés documentos, devolvés una promesa. El verificador te
  va a decir que esperaba un array y le llegó otra cosa.
- **`find` devuelve `[]` y `findOne` devuelve `null`** cuando no encuentran nada. No es lo
  mismo: por eso el 8 pide un documento y no un array de uno.
- **`countDocuments` devuelve un número.** Traer los 6 documentos para hacer `.length` también
  "funciona", pero trae datos al vicio: la cuenta la puede hacer la base.

## Las soluciones

Están en `soluciones.js`, comentadas. El verificador **no** las usa: corrige contra los
resultados esperados, así que podés chequearte sin abrirlas.

Para ver que el verificador funciona:

```bash
node ejercicios/verificar.js soluciones
```
