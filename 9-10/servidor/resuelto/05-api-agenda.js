// =====================================================================
//  05 — La agenda: una API completa
//
//  Correlo así:   node 05-api-agenda.js
//  O con recarga automática al guardar:   npm run dev
//  ⚠️ Ctrl+C al anterior.
//
//  Los cinco métodos HTTP sobre un mismo recurso: los contactos.
//  Los datos viven en un array acá en memoria: al reiniciar el servidor
//  vuelven al estado original. La base de datos la conectamos más adelante.
// =====================================================================

import express from "express";

const app = express();
app.use(express.json());


// ---------------------------------------------------------------------
//  Los datos
// ---------------------------------------------------------------------

let contactos = [
    { id: 1, nombre: "Ana Gómez",    email: "ana.gomez@mail.com",    telefono: "341-5551001", ciudad: "rosario" },
    { id: 2, nombre: "Bruno Díaz",   email: "bruno.diaz@mail.com",   telefono: "341-5551002", ciudad: "rosario" },
    { id: 3, nombre: "Carla Ruiz",   email: "carla.ruiz@mail.com",   telefono: "351-5551003", ciudad: "cordoba" },
    { id: 4, nombre: "Diego Sosa",   email: "diego.sosa@mail.com",   telefono: "351-5551004", ciudad: "cordoba" },
    { id: 5, nombre: "Elena Paz",    email: "elena.paz@mail.com",    telefono: "261-5551005", ciudad: "mendoza" },
    { id: 6, nombre: "Franco Lell",  email: "franco.lell@mail.com",  telefono: "341-5551006", ciudad: "rosario" }
];

// Para saber qué id darle al próximo que se cree.
let proximoId = 7;


// ═══════════════════════════════════════════════════════════════════
//  READ — GET /contactos
// ═══════════════════════════════════════════════════════════════════

app.get("/contactos", (req, res) => {
    const { ciudad } = req.query;

    // Sin filtro: devolvemos todo.
    if (!ciudad) {
        return res.status(200).json(contactos);
    }

    // Con filtro: devolvemos solo los de esa ciudad.
    const filtrados = contactos.filter(c => c.ciudad === ciudad);
    res.status(200).json(filtrados);
});
// 👀 GET /contactos                  →  200 · 6 contactos
// 👀 GET /contactos?ciudad=rosario   →  200 · 3 contactos
// 👀 GET /contactos?ciudad=cordoba   →  200 · 2 contactos
// 👀 GET /contactos?ciudad=mendoza   →  200 · 1 contacto


// ═══════════════════════════════════════════════════════════════════
//  READ — GET /contactos/:id
// ═══════════════════════════════════════════════════════════════════

app.get("/contactos/:id", (req, res) => {
    // req.params.id llega como texto: hay que convertirlo.
    const id = Number(req.params.id);

    const contacto = contactos.find(c => c.id === id);

    if (!contacto) {
        return res.status(404).json({ error: `No existe el contacto ${id}` });
    }

    res.status(200).json(contacto);
});
// 👀 GET /contactos/3    →  200 · Carla Ruiz
// 👀 GET /contactos/99   →  404 · { "error": "No existe el contacto 99" }
//
// 🗣️ Esta ruta va DESPUÉS de /contactos. Express prueba en orden, y
//    /contactos/:id no coincide con /contactos a secas, así que las dos
//    conviven sin pisarse.


// ═══════════════════════════════════════════════════════════════════
//  CREATE — POST /contactos
// ═══════════════════════════════════════════════════════════════════

app.post("/contactos", (req, res) => {
    const { nombre, email, telefono, ciudad } = req.body;

    // Validar antes de crear: si falta algo, 400 y no seguimos.
    if (!nombre || !email) {
        return res.status(400).json({
            error: "Faltan campos obligatorios",
            requeridos: ["nombre", "email"]
        });
    }

    const nuevo = {
        id: proximoId,
        nombre,
        email,
        telefono: telefono || "",
        ciudad:   ciudad   || ""
    };

    contactos.push(nuevo);
    proximoId++;

    // 201 porque se CREÓ algo. Y devolvemos el objeto creado, para que
    // el cliente sepa qué id le tocó.
    res.status(201).json(nuevo);
});
// 👀 POST /contactos
//    Body: { "nombre": "Gabriel Toro", "email": "g.toro@mail.com",
//            "telefono": "341-5551007", "ciudad": "rosario" }
//    →  201 · { "id": 7, ... }
//
// 👀 Repetilo: te crea el id 8, después el 9...
//    POST NO es idempotente. Cada vez crea uno nuevo.


// ═══════════════════════════════════════════════════════════════════
//  UPDATE — PUT /contactos/:id  →  REEMPLAZA TODO
// ═══════════════════════════════════════════════════════════════════

app.put("/contactos/:id", (req, res) => {
    const id = Number(req.params.id);
    const indice = contactos.findIndex(c => c.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: `No existe el contacto ${id}` });
    }

    const { nombre, email, telefono, ciudad } = req.body;

    if (!nombre || !email) {
        return res.status(400).json({
            error: "PUT reemplaza el recurso completo: mandá todos los campos",
            requeridos: ["nombre", "email", "telefono", "ciudad"]
        });
    }

    // Se arma un objeto NUEVO. Lo que no vino en el body, no queda.
    contactos[indice] = {
        id,
        nombre,
        email,
        telefono: telefono || "",
        ciudad:   ciudad   || ""
    };

    res.status(200).json(contactos[indice]);
});
// 👀 PUT /contactos/1
//    Body: { "nombre": "Ana Gómez", "email": "ana@nuevo.com" }
//    →  200 · { "id":1, "nombre":"Ana Gómez", "email":"ana@nuevo.com",
//               "telefono":"", "ciudad":"" }
//
// 🗣️ El teléfono y la ciudad quedaron vacíos. No es un bug: es lo que
//    PUT significa. Reemplazá el recurso por este.


// ═══════════════════════════════════════════════════════════════════
//  UPDATE — PATCH /contactos/:id  →  MODIFICA SOLO LO QUE MANDÁS
// ═══════════════════════════════════════════════════════════════════

app.patch("/contactos/:id", (req, res) => {
    const id = Number(req.params.id);
    const indice = contactos.findIndex(c => c.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: `No existe el contacto ${id}` });
    }

    // El spread copia lo que ya había y le pisa encima solo lo que vino.
    contactos[indice] = {
        ...contactos[indice],
        ...req.body,
        id                      // el id no se cambia nunca
    };

    res.status(200).json(contactos[indice]);
});
// 👀 PATCH /contactos/2
//    Body: { "email": "bruno@nuevo.com" }
//    →  200 · { "id":2, "nombre":"Bruno Díaz", "email":"bruno@nuevo.com",
//               "telefono":"341-5551002", "ciudad":"rosario" }
//
// 🗣️ ⭐ EL MISMO BODY, LOS DOS MÉTODOS, RESULTADOS DISTINTOS.
//    PUT deja el resto vacío. PATCH lo conserva.


// ═══════════════════════════════════════════════════════════════════
//  DELETE — DELETE /contactos/:id
// ═══════════════════════════════════════════════════════════════════

app.delete("/contactos/:id", (req, res) => {
    const id = Number(req.params.id);
    const indice = contactos.findIndex(c => c.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: `No existe el contacto ${id}` });
    }

    contactos.splice(indice, 1);

    // 204: salió bien y no hay nada que devolver.
    res.status(204).end();
});
// 👀 DELETE /contactos/6   →  204 · respuesta vacía
// 👀 Repetilo                →  404 · ya no está
//
// 🗣️ DELETE es idempotente: el estado final es "el 6 no existe", lo
//    llames una vez o diez. POST no lo es: cada llamada crea uno más.


// ---------------------------------------------------------------------
//  Ruta de bienvenida — el mapa de la API
// ---------------------------------------------------------------------

app.get("/", (req, res) => {
    res.json({
        api: "Agenda de contactos",
        endpoints: [
            "GET    /contactos",
            "GET    /contactos?ciudad=rosario",
            "GET    /contactos/:id",
            "POST   /contactos",
            "PUT    /contactos/:id",
            "PATCH  /contactos/:id",
            "DELETE /contactos/:id"
        ]
    });
});


// ---------------------------------------------------------------------
//  404 general — siempre último
// ---------------------------------------------------------------------

app.use((req, res) => {
    res.status(404).json({
        error: "Esa dirección no existe",
        pediste: `${req.method} ${req.originalUrl}`
    });
});


// process.env.PORT es una "variable de entorno": un valor que viene de
// afuera del código. Si nadie la define, usamos 3000.
// Sirve para dos cosas: cambiar el puerto sin tocar el archivo, y que
// el servidor funcione cuando lo subamos a un hosting (que elige el suyo).
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Agenda escuchando en http://localhost:${PORT}`);
});

// 💡 Si el 3000 está ocupado:   PORT=3001 node 05-api-agenda.js
//    (en PowerShell:  $env:PORT=3001; node 05-api-agenda.js)


// =====================================================================
//  ✅ EL MAPA COMPLETO
//
//    Método   Ruta               CRUD     Éxito   Si no existe
//    ─────────────────────────────────────────────────────────────
//    GET      /contactos         Read      200        —
//    GET      /contactos/:id     Read      200       404
//    POST     /contactos         Create    201        —
//    PUT      /contactos/:id     Update    200       404
//    PATCH    /contactos/:id     Update    200       404
//    DELETE   /contactos/:id     Delete    204       404
//
//  🗣️ Fijate que la MISMA dirección /contactos/:id hace cuatro cosas
//     distintas. Lo que cambia no es la URL: es el método.
//     Esa es la idea central de una API REST.
//
//  ⚠️ Todo esto está en UN archivo, a propósito. La próxima clase lo
//     partimos en routes/ y controllers/.
// =====================================================================
