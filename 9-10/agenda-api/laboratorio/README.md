# Laboratorio

**Esto no es parte de la aplicación.** Son cuatro scripts sueltos para probar Mongoose **sin
Express en el medio**: se corren, imprimen, y terminan.

Sirven para dos cosas:

- **Antes de escribir una ruta**, para entender qué hace un método sin la complicación del servidor
- **Cuando algo no anda**, para aislar el problema: si el script funciona, el error está en la ruta

```bash
node laboratorio/01-conectar.js
node laboratorio/02-modelo-y-consultas.js
node laboratorio/03-validaciones.js
node laboratorio/04-relaciones.js
```

> Usan la base **`agenda_lab`**, no la de la aplicación. Podés correrlos todas las veces que quieras
> sin arruinar los datos del proyecto: cada uno arranca limpiando lo suyo.

| Script | Qué muestra |
|---|---|
| `01-conectar.js` | La conexión sola · `process.exit(1)` · `ECONNREFUSED` |
| `02-modelo-y-consultas.js` | Schema y Model · `find` vs `findOne` · `{ new: true }` · la tabla de equivalencias con mongosh |
| `03-validaciones.js` | Las reglas del schema · `ValidationError` vs el **11000** · `runValidators` |
| `04-relaciones.js` | Embeber vs referenciar · `populate` · el problema N+1 |

Cada uno tiene los resultados esperados anotados con 👀 al lado de cada línea.
