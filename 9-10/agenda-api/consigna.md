# Consigna — Clase 11: la biblioteca, ahora con base de datos

**Nombre:** ______________________________   **Fecha:** ____________

> La biblioteca de la facultad quedó contenta con la API que les hiciste la clase pasada. Pero
> descubrieron algo: **cada vez que se reinicia el servidor, se pierden todos los libros que
> cargaron.**
>
> Te piden lo mismo de antes, pero **que quede guardado**.
>
> **Tu trabajo es traducir cada pedido a código.** Nadie te dice qué método de Mongoose usar.

Todo se prueba con **Postman**. Anotá siempre **el código de estado**.

---

# PARTE 0 — El proyecto

Carpeta nueva, `biblioteca-mongo`.

**0.1** Escribí los comandos, en orden:

```bash
1) ______________________________________

2) ______________________________________
```

**0.2**
> *"Necesito que el servidor se conecte a una base llamada `biblioteca` al arrancar, y que **si no
> puede conectarse, no arranque**: prefiero que falle de entrada y no que quede respondiendo mal."*

Archivo `db.js`:

```js




```

**Cadena de conexión que usaste:** `_________________________________`

**0.3** Apagá MongoDB (o cambiale el puerto a `27018`) y arrancá el servidor.

Error que aparece: `_______________________________________________`

¿Qué línea hizo que el programa terminara? `_______________________`

**0.4** ¿Por qué conviene que el servidor muera al arrancar en vez de seguir corriendo sin base?

`_______________________________________________________________`

---

# PARTE 1 — Los esquemas

Dos colecciones: **autores** y **libros**.

**1.1 — `models/autor.js`**
> *"De cada autor necesito guardar el nombre, la nacionalidad y el año de nacimiento.
> El nombre es **obligatorio** y no puede tener menos de 3 letras.
> La nacionalidad solo puede ser **argentina, uruguaya o chilena**, y si no me la mandan quiero que
> quede en argentina.
> El año de nacimiento tiene que estar **entre 1800 y 2010**."*

```js




```

**1.2 — `models/libro.js`**
> *"De cada libro necesito el título, el ISBN, el género, el año, si está disponible y de qué autor
> es.
> El título es **obligatorio**, mínimo 2 caracteres.
> El ISBN es **obligatorio y no se puede repetir**: es lo que identifica a la edición.
> El género solo puede ser **novela, cuento o poesía**; por defecto, novela.
> El año tiene que estar **entre 1400 y 2026**.
> Todo libro nuevo entra como **disponible**.
> Y quiero saber **cuándo se cargó cada uno**, sin tener que escribir la fecha a mano."*

```js






```

> 💡 Ojo con la fecha automática: hay una forma de escribirla que guarda la hora de arranque del
> servidor para todos los libros por igual. Fijate cuál es la correcta.

**1.3** Cargá estos datos de arranque en un `seed.js`:

| Autor | Nacionalidad | Nacimiento |
|---|---|---|
| Julio Cortázar | argentina | 1914 |
| Jorge Luis Borges | argentina | 1899 |
| Manuel Puig | argentina | 1932 |
| Roberto Arlt | argentina | 1900 |
| Mario Benedetti | uruguaya | 1920 |

| Título | ISBN | Género | Año | Autor | Disponible |
|---|---|---|---|---|---|
| Rayuela | 978-84-376-0001 | novela | 1963 | Cortázar | sí |
| Ficciones | 978-84-376-0002 | cuento | 1944 | Borges | sí |
| El Aleph | 978-84-376-0003 | cuento | 1949 | Borges | **no** |
| Boquitas pintadas | 978-84-376-0004 | novela | 1969 | Puig | sí |
| Los siete locos | 978-84-376-0005 | novela | 1929 | Arlt | sí |
| La tregua | 978-84-376-0006 | novela | 1960 | Benedetti | **no** |

**1.4** Abrí Compass. ¿Con qué nombre exacto aparecen las dos colecciones?

`_______________________`  y  `_______________________`

> ❓ ¿Por qué no se llaman como vos las escribiste en `mongoose.model(...)`?
>
> `_______________________________________________________________`

---

# PARTE 2 — Consultar

### 2.1
> *"Necesito obtener **el catálogo completo**, ordenado por título, y que en cada libro venga
> **el nombre del autor**, no un número."*

```js

```
**Devuelve:** `____` libros · **Código:** `____`

### 2.2
> *"Necesito obtener **un libro puntual** por su id. Si no existe, avisame."*

```js

```

| Petición | Código |
|---|---|
| un id que existe | |
| `6aa0000000000000000000aa` | |

### 2.3
> *"Necesito poder **filtrar por género**: `/libros?genero=novela`. Si no me mandan filtro, quiero el
> catálogo entero."*

```js

```

| Petición | Devuelve |
|---|---|
| `/libros` | |
| `/libros?genero=novela` | |
| `/libros?genero=cuento` | |
| `/libros?genero=poesia` | |

### 2.4
> *"Necesito además poder **filtrar por los que están disponibles**: `/libros?disponible=true`."*

> 💡 Acordate de qué tipo de dato llega por la URL.

```js

```

| Petición | Devuelve |
|---|---|
| `/libros?disponible=true` | |
| `/libros?disponible=false` | |

---

# PARTE 3 — Crear, modificar y borrar

### 3.1
> *"Necesito poder **dar de alta un libro**. Si le falta algo o los datos están mal, quiero que me
> diga **qué** está mal, no un error genérico."*

```js

```

| Body | Código | Qué devolvió |
|---|---|---|
| completo y válido | | |
| `{ "anio": 1990 }` | | |
| con un ISBN que ya existe | | |
| con `"genero": "ensayo"` | | |

### 3.2
> *"Necesito poder **cambiar solo la disponibilidad** de un libro, sin tener que mandar de nuevo el
> título, el ISBN y todo lo demás."*

```js

```

### 3.3
> *"Y necesito también poder **reemplazar la ficha completa**."*

```js

```

### 3.4 — ⭐ La comparación
Con la base recién sembrada, mandale a Rayuela **el mismo body** a las dos rutas:

```json
{ "titulo": "Rayuela (ed. 2020)", "isbn": "978-84-376-0001" }
```

> ⚠️ Reiniciá y volvé a sembrar entre una y otra.

| | `genero` | `anio` | `disponible` | `autor` |
|---|---|---|---|---|
| Antes | `novela` | `1963` | `true` | Cortázar |
| Después de `PATCH` | | | | |
| Después de `PUT` | | | | |

> ❓ El género quedó en `novela` después del PUT. ¿Se conservó, o pasó otra cosa?
>
> `_______________________________________________________________`

### 3.5
> *"Necesito poder **dar de baja un libro**. Si no existe, avisame."*

```js

```

| Petición | Código |
|---|---|
| un id que existe | |
| el mismo, otra vez | |

### 3.6 — ⭐
Probá poner `{ "anio": 3000 }` con PATCH.

| Con `runValidators` | Sin `runValidators` |
|---|---|
| | |

> ❓ ¿Cuál de los dos resultados es peligroso, y por qué?
>
> `_______________________________________________________________`

---

# PARTE 4 — Que los errores digan la verdad

Armá **una sola función** que traduzca los errores de Mongoose a códigos HTTP, y usala en todas las
rutas.

**4.1** Completá la tabla:

| Situación | `error.name` o `error.code` | Código HTTP |
|---|---|---|
| Falta el título | | |
| El ISBN ya existe | | |
| Pediste `/libros/abc` | | |
| Se rompió algo del servidor | | |

**4.2** ⭐ ¿Por qué el error de ISBN repetido **no** es un `ValidationError`, si `unique` está escrito
al lado de `required`?

`_______________________________________________________________`

`_______________________________________________________________`

**4.3** `/libros/abc` y `/libros/6aa0000000000000000000aa` fallan los dos, pero con códigos
distintos. ¿Por qué?

`_______________________________________________________________`

**4.4** ¿Qué parte del error va a la respuesta del cliente y qué parte va al log del servidor?
¿Por qué no se le manda todo?

`_______________________________________________________________`

---

# PARTE 5 — Relaciones

### 5.1
> *"Necesito obtener **la lista de autores**."*

```js

```
**Devuelve:** `____`

### 5.2
> *"Necesito obtener **todos los libros de un autor**, sabiendo su id, con el nombre del autor y
> cuántos son. Ordenados del más viejo al más nuevo."*

```js



```

**Para Borges devuelve:** `____` libros: `_______________________________`

### 5.3
> *"Necesito un **resumen**: cuántos libros tengo de cada autor, de mayor a menor."*

```js



```

| Autor | Libros |
|---|---|
| | |
| | |

**¿Cuántos autores aparecen en el resumen?** `____`

### 5.4 — ⭐
Probá esto y anotá qué devuelve:

```js
await Libro.find({ "autor.nombre": "Jorge Luis Borges" })
```

**Devuelve:** `____`   **¿Dio error?** `____`

> ❓ ¿Por qué?
>
> `_______________________________________________________________`

### 5.5
Guardá un libro con un `autor` que sea un ObjectId **que no existe en la colección de autores**.

**¿Lo dejó?** `____`

> ❓ En MySQL esto era imposible. ¿Qué había ahí que acá no hay?
>
> `_______________________________________________________________`

---

# PARTE 6 — Para pensar

**6.1** ¿Cuál es la diferencia entre un **Schema** y un **Model**?

`_______________________________________________________________`

**6.2** ¿Por qué toda ruta que consulta la base tiene que ser `async` y llevar `try/catch`?
¿Qué pasa si falta el `try/catch`?

`_______________________________________________________________`

**6.3** ¿Qué devuelve `find()` cuando no encuentra nada? ¿Y `findById()`? ¿Por qué importa la
diferencia a la hora de decidir si respondés 404?

`_______________________________________________________________`

**6.4** ¿Por qué `populate` no es lo mismo que un `JOIN` de SQL? ¿Qué pasa realmente por detrás?

`_______________________________________________________________`

**6.5** Tenés que modelar: *"un libro tiene un autor"* y *"un libro tiene un ISBN"*.
¿Cuál embeberías y cuál referenciarías? ¿Por qué?

`_______________________________________________________________`

---

## ✅ Antes de entregar

- [ ] Los 4 puntos de la parte 0, con el error de conexión provocado
- [ ] Los 4 de la parte 1, con las dos colecciones sembradas
- [ ] Los 4 de la parte 2, con sus tablas completas
- [ ] Los 6 de la parte 3, incluida la comparación PUT/PATCH
- [ ] La función de errores de la parte 4 y sus 4 preguntas
- [ ] Los 5 de la parte 5
- [ ] Las 5 preguntas de la parte 6
- [ ] El proyecto con esta estructura:

```
biblioteca-api/
├── package.json
├── .gitignore
└── src/
    ├── index.js          ← el servidor y las rutas
    ├── db.js             ← la conexión
    ├── seed.js           ← los datos de arranque
    ├── models/
    │   ├── autor.js
    │   └── libro.js
    └── utils/
        └── manejarError.js
```

---

## 🆘 Si algo no da

| Síntoma | Revisá |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB no está corriendo |
| `Cannot find module 'mongoose'` | ¿Corriste `npm install mongoose`? ¿Estás en la carpeta del proyecto? |
| `Operation buffered timed out after 10000ms` | Te falta el `await` de la conexión antes de usar los modelos |
| La colección no aparece en Compass | Todavía no guardaste nada, o la buscás en singular |
| La petición queda cargando y nunca responde | Falta el `try/catch`, o falta un `res` en algún camino |
| El update "no hace nada" | Falta `{ new: true }`: guardó bien, te devolvió la foto vieja |
| Guarda datos inválidos en un update | Falta `{ runValidators: true }` |
| Un ISBN repetido te da 500 | Falta `error.code === 11000` en tu traductor |
| `/libros/abc` te da 500 | Falta `CastError` en tu traductor |
| El autor sale como un número largo | Falta el `.populate("autor")` |
| `Cannot overwrite model once compiled` | Registraste dos veces un modelo con el mismo nombre |
| Todo quedó hecho un desastre | Volvé a correr el `seed.js` |
