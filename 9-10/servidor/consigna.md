# Consigna — Clase 10: tu primer servidor

**Nombre:** ______________________________   **Fecha:** ____________

> Te contrató la **biblioteca de la facultad**. Necesitan una API para su catálogo: un programa que
> se quede corriendo y responda pedidos sobre los libros.
>
> **Tu trabajo es traducir cada pedido a una ruta.** Nadie te dice qué método usar ni qué código
> devolver: eso lo decidís vos.

Todo se prueba con **Postman**. Anotá siempre **el código de estado** que te devuelve.

---

# PARTE 0 — Armar el proyecto

Desde una carpeta vacía llamada `biblioteca-api`:

**0.1** Escribí los comandos que usaste, en orden:

```bash
1) ______________________________________

2) ______________________________________
```

**0.2** Después de esos dos comandos, ¿qué archivos y carpetas aparecieron?

`_______________________________________________________________`

**0.3** Tu proyecto va a usar `import`. ¿Qué línea tenés que agregarle al `package.json`, y en qué
pasaría si no la ponés?

Línea: `_______________________________`

Error que daría: `_______________________________________________`

**0.4** Dejá el `package.json` con estos dos scripts y anotá qué comando corre cada uno:

| Script | Comando para ejecutarlo | Qué hace de distinto |
|---|---|---|
| `start` | | |
| `dev` | | |

**0.5** Creá el `.gitignore`. ¿Qué carpeta NO se sube al repositorio, y por qué no hace falta subirla?

`_______________________________________________________________`

---

# PARTE 1 — Que arranque

### 1.1
> *"Necesito que el servidor arranque en el puerto 3000 y que, si entro a la dirección raíz desde el
> navegador, me responda el texto `Biblioteca UTN`."*

```js




```

**Código de estado que devolvió:** `____`

### 1.2
> *"Necesito que la terminal me avise, cuando arranca, en qué dirección quedó escuchando."*

```js

```

**Lo que salió en la terminal:** `_______________________________________`

### 1.3
Frená el servidor y **borrá la línea del `app.listen`**. Corré de nuevo.

¿Qué error tira? `_______________________________________________`

¿Por qué? `_______________________________________________`

Volvé a ponerla.

### 1.4
Con el servidor corriendo, **abrí otra terminal y arrancalo de nuevo**.

Error que aparece: `_______________________________________________`

¿Cómo se soluciona? `_______________________________________________`

---

# PARTE 2 — Que responda datos

Copiá este catálogo dentro de tu archivo:

```js
let libros = [
    { id: 1, titulo: "Rayuela",               autor: "Julio Cortázar",  genero: "novela", anio: 1963, disponible: true  },
    { id: 2, titulo: "Ficciones",             autor: "Jorge Luis Borges", genero: "cuento", anio: 1944, disponible: true  },
    { id: 3, titulo: "El Aleph",              autor: "Jorge Luis Borges", genero: "cuento", anio: 1949, disponible: false },
    { id: 4, titulo: "Boquitas pintadas",     autor: "Manuel Puig",     genero: "novela", anio: 1969, disponible: true  },
    { id: 5, titulo: "Los siete locos",       autor: "Roberto Arlt",    genero: "novela", anio: 1929, disponible: true  },
    { id: 6, titulo: "Sobre héroes y tumbas", autor: "Ernesto Sabato",  genero: "novela", anio: 1961, disponible: false }
];

let proximoId = 7;
```

### 2.1
> *"Necesito obtener **el catálogo completo** en `/libros`."*

```js

```
**Devuelve:** `____` libros · **Código:** `____`

### 2.2
> *"Necesito una ficha de la biblioteca en `/info`: el nombre, la dirección y la cantidad de libros
> que tenemos. Que la cantidad **no esté escrita a mano**: que la calcule."*

```js

```

### 2.3
> *"Necesito que, si alguien entra a una dirección que no existe, le responda un mensaje claro en
> vez de la pantalla fea de Express."*

```js

```
**Código:** `____`

> ⚠️ Fijate **dónde** ponés esta ruta. Probá también qué pasa si la ponés arriba de todo.

¿Qué pasó cuando la pusiste primera? `_______________________________________`

---

# PARTE 3 — Que reciba datos

### 3.1
> *"Necesito obtener **un libro puntual** por su número: `/libros/3` me tiene que traer El Aleph."*

```js

```
**`/libros/3` devuelve:** `_______________`   **Código:** `____`

### 3.2
> *"Y si el número no existe, necesito que me lo diga en vez de responder vacío."*

```js

```
**`/libros/99` devuelve:** `_______________`   **Código:** `____`

> 💡 Ojo con el tipo de dato de `req.params.id`.

**¿De qué tipo llega el `id` de la URL?** `____________`
**¿Qué le hiciste para poder compararlo?** `____________________`

### 3.3
> *"Necesito poder **filtrar el catálogo por género**, sin cambiar la dirección: algo tipo
> `/libros?genero=novela`. Si no me mandan filtro, quiero el catálogo entero."*

```js

```

| Petición | Devuelve |
|---|---|
| `/libros` | |
| `/libros?genero=novela` | |
| `/libros?genero=cuento` | |
| `/libros?genero=poesia` | |

### 3.4
> *"Necesito además poder **filtrar por los que están disponibles**: `/libros?disponible=true`."*

> 💡 Acordate de qué tipo de dato llega por la URL.

```js

```
**Devuelve:** `____` libros

### 3.5
> *"Necesito una ruta de prueba `/eco` que me devuelva **tal cual lo que le mandé** en el body, para
> chequear que los datos me están llegando."*

```js

```

**Body que mandaste:** `_______________________________________`
**Lo que te devolvió:** `_______________________________________`

Ahora **comentá la línea `app.use(express.json())`** y repetí la petición.

¿Qué pasó? `_______________________________________________`

---

# PARTE 4 — Que devuelva el código correcto

Para cada situación, escribí qué código de estado corresponde:

| Situación | Código |
|---|---|
| Pidieron el catálogo y se los diste | |
| Crearon un libro nuevo | |
| Borraron un libro | |
| Pidieron el libro 99, que no existe | |
| Quisieron crear un libro sin título | |
| Mandaron un token vencido | |
| Están logueados pero no son bibliotecarios | |
| Se rompió el código del servidor | |

**4.1** ¿Qué diferencia hay entre **401** y **403**?

`_______________________________________________________________`

**4.2** Escribiste `res.status(404)` solo, sin nada más, y la petición queda cargando para siempre.
¿Por qué?

`_______________________________________________________________`

---

# PARTE 5 — La API completa

Ahora las cinco operaciones sobre `/libros`.

### 5.1 — Crear
> *"Necesito poder **dar de alta un libro nuevo**. El título y el autor son obligatorios; el género y
> el año pueden venir o no. El id lo tiene que poner el servidor, no yo."*

```js




```

**Mandalo tres veces seguidas.** ¿Qué ids te fue dando? `____  ____  ____`

**¿POST es idempotente?** `____`  ¿Por qué? `_______________________________`

### 5.2 — Validar
> *"Si me olvido de mandar el título, necesito que me avise **qué campos faltan**, no que me guarde
> un libro sin nombre."*

```js

```
**Código:** `____`   **Mensaje que devolviste:** `_______________________________`

### 5.3 — Reemplazar
> *"Necesito poder **reemplazar la ficha completa** de un libro."*

```js




```

### 5.4 — Modificar
> *"Necesito poder **cambiar solo el estado de disponibilidad** de un libro, sin tener que mandar de
> nuevo el título, el autor y todo lo demás."*

```js




```

### 5.5 — ⭐ La comparación
Mandale **el mismo body** a las dos rutas y anotá el resultado completo:

Body:

```json
{ "titulo": "Rayuela (edición 2020)", "autor": "Julio Cortázar" }
```

> ⚠️ Reiniciá el servidor entre una y otra: si no, la segunda trabaja sobre lo que dejó la primera.

| | `genero` | `anio` | `disponible` |
|---|---|---|---|
| Antes | `novela` | `1963` | `true` |
| Después de `PUT /libros/1` | | | |
| Después de `PATCH /libros/1` | | | |

> ❓ ¿Cuál de los dos perdió datos? ¿Por qué no es un bug?
>
> `_______________________________________________________________`

### 5.6 — Borrar
> *"Necesito poder **dar de baja un libro**. Si el número no existe, avisame."*

```js



```

| Petición | Código | Cuerpo de la respuesta |
|---|---|---|
| `DELETE /libros/5` | | |
| `DELETE /libros/5` otra vez | | |

> ❓ ¿DELETE es idempotente? ¿Por qué?
>
> `_______________________________________________________________`

### 5.7 — El mapa
Completá la tabla de tu propia API:

| Método | Ruta | CRUD | Código si sale bien | Código si no existe |
|---|---|---|---|---|
| | `/libros` | Read | | — |
| | `/libros/:id` | Read | | |
| | `/libros` | Create | | — |
| | `/libros/:id` | Update | | |
| | `/libros/:id` | Update | | |
| | `/libros/:id` | Delete | | |

---

# PARTE 6 — Para pensar

**6.1** ¿Qué hace `app.listen` que no hace ninguna otra línea del archivo?

`_______________________________________________________________`

**6.2** Tenés `/libros/:id` y `/libros/disponibles` (una ruta fija). ¿Importa el orden en que las
escribas? ¿Por qué?

`_______________________________________________________________`

**6.3** ¿Cuándo usarías `req.params` y cuándo `req.query`? Dá un ejemplo de cada uno con tu API.

`_______________________________________________________________`

**6.4** Tu compañero dice que su API "anda perfecto en Postman" pero desde la página web no funciona.
¿Qué le puede estar pasando, y por qué Postman no se lo mostró?

`_______________________________________________________________`

**6.5** ¿Por qué `node_modules/` no se sube al repositorio, si es lo que hace funcionar el proyecto?

`_______________________________________________________________`

---

## ✅ Antes de entregar

- [ ] Las 5 preguntas de la parte 0
- [ ] Los 4 puntos de la parte 1, incluidos los dos errores provocados
- [ ] Los 3 de la parte 2
- [ ] Los 5 de la parte 3
- [ ] La tabla de códigos y las 2 preguntas de la parte 4
- [ ] Las 7 rutas de la parte 5, con la comparación PUT/PATCH completa
- [ ] Las 5 preguntas de la parte 6
- [ ] El archivo `.js` andando

---

## 🆘 Si algo no da

| Síntoma | Revisá |
|---|---|
| `Cannot find module 'express'` | ¿Corriste `npm install express`? ¿Estás parado en la carpeta del proyecto? |
| `Cannot use import statement outside a module` | Falta `"type": "module"` en el `package.json` |
| `require is not defined in ES module scope` | El proyecto es ESM: usá `import`, no `require` |
| `EADDRINUSE :::3000` | Quedó otro servidor corriendo. Ctrl+C en la otra terminal |
| El programa termina solo y no da error | Falta `app.listen` |
| `req.body` es `undefined` | Falta `app.use(express.json())`, o está **debajo** de las rutas |
| En Postman el body llega vacío igual | Falta elegir **Body → raw → JSON** |
| `Cannot GET /libros` | La ruta está mal escrita, o estás usando otro método |
| Todas las rutas dan 404 | El manejador de 404 quedó arriba de las demás |
| `Cannot set headers after they are sent` | Falta un `return` antes de algún `res` |
| El id nunca coincide | `req.params.id` es texto: convertilo con `Number()` |
| Cambiaste el código y no pasa nada | Ctrl+C y arrancá de nuevo, o usá `npm run dev` |
