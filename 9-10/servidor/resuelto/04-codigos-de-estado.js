// =====================================================================
//  04 — Los códigos de estado
//
//  Correlo así:   node 04-codigos-de-estado.js
//  ⚠️ Ctrl+C al anterior.
//
//  Todas estas rutas devuelven datos. Lo que cambia es el NÚMERO que
//  acompaña a la respuesta. Miralo en Postman, arriba a la derecha.
// =====================================================================

import express from "express";

const app = express();
app.use(express.json());


// ---------------------------------------------------------------------
//  Cómo se pone el código
// ---------------------------------------------------------------------
//
//    res.status(201).json({ ... })
//        ▲              ▲
//        │              └─ el cuerpo de la respuesta
//        └──────────────── el código de estado
//
// status() no responde: solo deja anotado el número. La respuesta se
// manda recién con json() o send(). Por eso siempre van encadenados.
//
// Si no ponés status(), Express manda 200 automáticamente.

5
// ═══════════════════════════════════════════════════════════════════
//  2xx — SALIÓ BIEN
// ═══════════════════════════════════════════════════════════════════

// 200 OK — el de siempre. GET, PUT y PATCH exitosos.
app.get("/ok", (req, res) => {
    res.status(200).json({ mensaje: "Todo bien" });
});

// 201 Created — se creó algo nuevo. Es el que corresponde a un POST.
app.post("/crear", (req, res) => {
    res.status(201).json({
        mensaje: "Recurso creado",
        recurso: req.body
    });
});

// 204 No Content — salió bien y no hay nada que devolver.
// El de un DELETE. La respuesta NO lleva cuerpo: por definición está vacía.
app.delete("/borrar", (req, res) => {
    res.status(204).end();
});
// 👀 En Postman: código 204 y el panel de respuesta vacío.
//    Está bien que esté vacío. Eso es exactamente lo que significa 204.


// ═══════════════════════════════════════════════════════════════════
//  4xx — EL CLIENTE PIDIÓ MAL
// ═══════════════════════════════════════════════════════════════════
// La culpa es de quien hizo la petición, no del servidor.

// 400 Bad Request — la petición está mal armada o le falta algo.
app.post("/validar", (req, res) => {
    const { nombre, email } = req.body;

    if (!nombre || !email) {
        return res.status(400).json({
            error: "Faltan campos obligatorios",
            requeridos: ["nombre", "email"]
        });
    }

    res.status(201).json({ mensaje: "Datos válidos", nombre, email });
});
// 🗣️ Fijate el `return` antes del res. Sin él, la función SIGUE y trata
//    de responder dos veces. Responder dos veces a la misma petición es
//    un error de Node. El `return` corta ahí.

// 401 Unauthorized — no sé quién sos.
app.get("/privado", (req, res) => {
    res.status(401).json({ error: "Falta el token de autenticación" });
});

// 403 Forbidden — sé quién sos, pero no podés.
app.get("/admin", (req, res) => {
    res.status(403).json({ error: "No tenés permisos para esta sección" });
});

// 404 Not Found — no existe.
app.get("/usuarios/:id", (req, res) => {
    res.status(404).json({ error: `No existe el usuario ${req.params.id}` });
});


// ═══════════════════════════════════════════════════════════════════
//  5xx — SE ROMPIÓ EL SERVIDOR
// ═══════════════════════════════════════════════════════════════════
// La culpa es nuestra. Nunca se le manda al cliente el detalle técnico.

app.get("/roto", (req, res) => {
    res.status(500).json({ error: "Error interno del servidor" });
});


// 404 general para todo lo que no coincidió
app.use((req, res) => {
    res.status(404).json({ error: "Esa dirección no existe" });
});

app.listen(3000, () => {
    console.log("Servidor escuchando en http://localhost:3000");
});


// =====================================================================
//  ✅ LA TABLA QUE HAY QUE SABERSE
//
//    200  OK                     GET, PUT, PATCH salieron bien
//    201  Created                POST salió bien
//    204  No Content             DELETE salió bien (sin cuerpo)
//
//    400  Bad Request            faltan datos / vienen mal
//    401  Unauthorized           no te identificaste
//    403  Forbidden              te identificaste pero no podés
//    404  Not Found              no existe
//
//    500  Internal Server Error  se rompió acá adentro
//
//  El primer dígito ya te dice todo:
//    2xx  bien   ·   4xx  revisá lo que mandaste   ·   5xx  revisá el servidor
//
//  401 vs 403:  uno es IDENTIDAD, el otro es PERMISOS.
// =====================================================================
