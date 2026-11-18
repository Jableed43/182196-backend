# Clases 9 y 10 — Mongoose + Express

La clase tiene dos partes:

1. **La primera hora, consultas**: las vemos en `mongosh` pegando de a una
   (`consultas-mongosh.js`) y después 12 ejercicios que se corrigen solos, en
   `agenda-api/ejercicios/`.
2. **El resto, Node + Express + Mongoose**: el servidor desde cero y después las mismas rutas
   pero con los datos saliendo de MongoDB.

Son dos proyectos separados, cada uno con su `package.json`. Instalá las dependencias una vez:

```bash
cd agenda-api && npm install
```

```bash
cd servidor && npm install
```

## Parte 1 — Mongoose (`agenda-api/`)

Necesita **MongoDB corriendo** en `localhost:27017`. Los scripts trabajan sobre la base
`agenda_lab`, que es sólo para practicar: no tocan nada de las clases anteriores y se pueden
correr todas las veces que quieras.

```bash
cd agenda-api
node laboratorio/01-conectar.js
node laboratorio/02-modelo-y-consultas.js
node laboratorio/03-validaciones.js
node laboratorio/04-relaciones.js
```

| Archivo | Qué muestra |
| :--- | :--- |
| `laboratorio/01-conectar.js` | la conexión, y `process.exit(1)` si la base no está |
| `laboratorio/02-modelo-y-consultas.js` | `find` contra `findOne`, ordenar, limitar, update y delete |
| `laboratorio/03-validaciones.js` | cada regla del esquema fallando, el `11000` y `runValidators` |
| `laboratorio/04-relaciones.js` | `ref`, el resultado sin `populate` y con `populate` |
| `src/models/contacto.js` | el `Schema` y el `model`, con todas las reglas |
| `src/models/grupo.js` | el modelo al que `contacto` hace referencia |
| `src/utils/manejarError.js` | cómo se separa un `ValidationError` de un `11000` |
| `src/db.js` | la conexión, en un solo lugar |
| `ejercicios/` | **los 12 ejercicios de consultas, con verificador** |
| `servidor.js` | **el servidor que escribimos en clase**: 6 pasos como TODO |
| `resuelto/servidor.js` | ese mismo, terminado |
| `src/index.js` | el API completa con las 7 rutas: a dónde llegamos |
| `src/seed.js` | deja la base en un estado conocido: `npm run seed` |
| `consigna.md` | ejercicio extra: el blog con usuarios y posts |

**Las tres cosas para no olvidarse:**

- `find` sin resultados devuelve **`[]`**; `findOne` devuelve **`null`**. De ahí viene el
  `Cannot read properties of null`.
- **`unique` no es un validador, es un índice.** Su error no es `ValidationError`: es código
  **`11000`**.
- **Los updates no validan solos.** Hay que pasarles `runValidators: true`, o entra cualquier
  cosa.

### Las consultas en mongosh

`consultas-mongosh.js` **no se ejecuta**: se copia de a una consulta. Abrís la consola apuntando
a la base y vas pegando:

```bash
mongosh agenda
```

Debajo de cada consulta está el resultado que tiene que dar. Son 25, de `find()` a `$lookup`.

### Los ejercicios de consultas

```bash
cd agenda-api
npm run seed                      # una vez, deja la base con 6 contactos y 3 grupos
node ejercicios/verificar.js      # corrige lo que escribiste en ejercicios/consultas.js
```

Escribís las consultas en `ejercicios/consultas.js` y el verificador te dice, una por una, si
está bien, si está mal y qué esperaba, o si falta. Corrélo todas las veces que quieras. El
detalle está en `ejercicios/README.md`.

### El servidor que escribimos en clase

`agenda-api/servidor.js` está **casi vacío a propósito**: tiene los 6 pasos como `TODO` y nada
más. Lo escribimos juntos en clase. Son 4 rutas y unas 34 líneas.

```bash
node servidor.js
```

Y con el servidor andando, en el navegador:

```
http://localhost:3000/ping
http://localhost:3000/contactos
http://localhost:3000/contactos?ciudad=rosario
http://localhost:3000/cualquier-cosa     -> tiene que dar 404
```

La versión terminada está en `agenda-api/resuelto/servidor.js`. **No la abras antes de
intentarlo**: la mitad del punto de la clase es ver qué pasa cuando falta algo.

### El API completa, a dónde llegamos

```bash
npm run seed      # una vez
npm run dev       # levanta src/index.js en http://localhost:3000
```

Son **las mismas rutas** del servidor de la parte 2, pero los datos salen de MongoDB: si lo
frenás y lo volvés a levantar, los contactos siguen ahí. Y las validaciones ya no son `if`
escritos a mano: las reglas del esquema vuelven como **400 con los motivos**.

## Parte 2 — Express sin base (`servidor/resuelto/`)

Ejemplos de Express **sin** base de datos: los contactos están en un array en memoria. Son de
consulta, para comparar con el servidor que escribimos nosotros.

```bash
cd servidor
node resuelto/01-servidor-minimo.js     # y abrí http://localhost:3000
node resuelto/03-parametros.js
node resuelto/05-api-agenda.js          # la API en memoria, la de la colección de Postman
```

Se frena con `Ctrl + C`.

| Archivo | Qué muestra |
| :--- | :--- |
| `resuelto/01-servidor-minimo.js` | los cuatro pasos: `import`, `app`, la ruta y `listen` |
| `resuelto/00-mismo-servidor-commonjs.cjs` | el mismo servidor con `require`, para comparar |
| `resuelto/02-rutas-y-respuestas.js` | varias rutas y las formas de responder |
| `resuelto/03-parametros.js` | params, query y body juntos |
| `resuelto/04-codigos-de-estado.js` | un endpoint por código de estado |
| `resuelto/05-api-agenda.js` | la API de contactos completa, con los 5 métodos |
| `consigna.md` | el ejercicio: la API de contactos en cinco rutas |
| `../postman/agenda.postman_collection.json` | 11 peticiones listas para importar |

**Las tres cosas para no olvidarse:**

- **`app.listen` es lo único que mantiene vivo al proceso.** Si lo sacás, el programa termina
  **sin error y sin aviso**. Probalo.
- **Sin `app.use(express.json())`, `req.body` es `undefined`**, y tampoco avisa.
- **PUT reemplaza todo, PATCH cambia sólo lo que mandás.** Si actualizás con PUT y mandás un
  campo de menos, ese campo se pierde.

## Postman

Importá `postman/agenda.postman_collection.json` y levantá `servidor/05-api-agenda.js`. Las
respuestas que tiene que dar:

| Petición | Código |
| :--- | :-: |
| `GET /contactos` | 200 |
| `GET /contactos/999` | 404 |
| `POST /contactos` con los 4 campos | 201 |
| `POST /contactos` sin `email` | 400 |
| `PUT /contactos/1` con los 4 campos | 200 |
| `PUT /contactos/1` con 2 campos | 400 |
| `PATCH /contactos/3` con sólo `ciudad` | 200 |
| `DELETE /contactos/2` | 204, sin cuerpo |

El `DELETE` devuelve **204 y el cuerpo vacío**: el panel de respuesta de Postman queda en
blanco y está bien así.

Si no tenés Postman, para los GET alcanza el navegador y para el POST:

```bash
curl -X POST http://localhost:3000/contactos -H "Content-Type: application/json" -d "{\"nombre\":\"Prueba\",\"email\":\"prueba@mail.com\",\"telefono\":\"341-1111111\",\"ciudad\":\"rosario\"}"
```

## Los ejercicios

- `agenda-api/consigna.md` — el blog con usuarios y posts (Mongoose).
- `servidor/consigna.md` — la API de contactos en cinco rutas (Express), en 7 partes.

La próxima clase une las dos mitades: el servidor Express separado en rutas y controllers,
hablando con MongoDB a través de Mongoose.
