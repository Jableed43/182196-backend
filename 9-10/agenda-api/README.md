# Agenda API

API de contactos con **Express + MongoDB**. Es el proyecto que se construye en la clase 11.

## Cómo levantarlo

```bash
npm install
npm run seed     # carga los datos de arranque
npm run dev      # levanta el servidor en http://localhost:3000
```

> Necesita **MongoDB corriendo** en `localhost:27017`.
> Verificalo con `mongosh --eval "db.version()"`.

## Los comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta el servidor y lo reinicia solo al guardar |
| `npm start` | Lo levanta sin recarga automática |
| `npm run seed` | **Botón de reset.** Borra todo y recarga los datos de arranque |

## La estructura

```
agenda-api/
├── package.json
├── .env.ejemplo          ← qué variables necesita el proyecto
├── .gitignore
├── laboratorio/          ← scripts sueltos de prueba (no son la app)
└── src/
    ├── index.js          ← el servidor y las rutas
    ├── db.js             ← la conexión
    ├── seed.js           ← los datos de arranque
    ├── models/
    │   ├── contacto.js
    │   └── grupo.js
    └── utils/
        └── manejarError.js
```

**Cada archivo tiene una sola responsabilidad.** `db.js` es el único lugar del proyecto que sabe
dónde está la base: si mañana se muda, se toca ahí y nada más.

## Los datos

`npm run seed` deja:

- **3 grupos** — familia, trabajo, facultad
- **6 contactos** — rosario 3 · cordoba 2 · mendoza 1 · familia 3 · trabajo 2 · facultad 1

## Los endpoints

| Método | Ruta | Éxito | Si no existe |
|---|---|---|---|
| GET | `/contactos` | 200 | — |
| GET | `/contactos?ciudad=rosario` | 200 | — |
| GET | `/contactos/:id` | 200 | 404 |
| POST | `/contactos` | 201 | — |
| PUT | `/contactos/:id` | 200 | 404 |
| PATCH | `/contactos/:id` | 200 | 404 |
| DELETE | `/contactos/:id` | 204 | 404 |
| GET | `/grupos` | 200 | — |
| GET | `/grupos/resumen` | 200 | — |

Los datos inválidos responden **400** con el detalle de qué está mal.

## Lo que todavía no está

Las rutas y su lógica están **todas en `src/index.js`**. La separación en `routes/` y
`controllers/` es el tema de la próxima clase.
