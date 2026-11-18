// =====================================================================
//  03 — Las tres formas de mandarle datos al servidor
//
//  Correlo así:   node 03-parametros.js
//  ⚠️ Ctrl+C al anterior.
// =====================================================================

import express from "express";

const app = express();


// ---------------------------------------------------------------------
//  ⭐ EL MIDDLEWARE QUE HABILITA EL BODY
// ---------------------------------------------------------------------
// Esta línea le dice a Express: "si llega una petición con JSON en el
// cuerpo, leelo y dejámelo listo en req.body".
//
// Sin ella, req.body es undefined. No tira error: simplemente no está.
//
// Va ARRIBA de las rutas. Express ejecuta las cosas en el orden en que
// las escribís, y esto tiene que pasar antes de que llegue a la ruta.
app.use(express.json());

// (En Express 4 esto se hacía con el paquete body-parser. Desde Express 5
//  viene incluido y no hay que instalar nada.)


// ═══════════════════════════════════════════════════════════════════
//  FORMA 1 — req.params : parte de la URL
// ═══════════════════════════════════════════════════════════════════
// Los dos puntos convierten ese tramo en una variable.
// "/usuarios/:id" coincide con /usuarios/7, /usuarios/pepe, /usuarios/abc

app.get("/usuarios/:id", (req, res) => {
    res.json({
        mensaje: "Me pediste un usuario",
        id: req.params.id,
        tipo: typeof req.params.id
    });
});
// 👀 http://localhost:3000/usuarios/7
//    →  { "mensaje": "...", "id": "7", "tipo": "string" }
//
// 🗣️ OJO: el id llegó como "7" entre comillas. TODO lo que viene por la
//    URL es texto. Si vas a comparar con un número, convertilo:
//    Number(req.params.id)


// Se pueden encadenar varios
app.get("/materias/:materia/alumnos/:legajo", (req, res) => {
    res.json({
        materia: req.params.materia,
        legajo:  req.params.legajo
    });
});
// 👀 http://localhost:3000/materias/backend/alumnos/1234
//    →  { "materia": "backend", "legajo": "1234" }


// ═══════════════════════════════════════════════════════════════════
//  FORMA 2 — req.query : lo que va después del ?
// ═══════════════════════════════════════════════════════════════════
// No se declara en la ruta. Express lo arma solo con lo que venga
// después del signo de pregunta, separado por &.
//
// Se usa para cosas OPCIONALES: filtros, orden, paginado.

app.get("/buscar", (req, res) => {
    res.json({
        recibi: req.query
    });
});
// 👀 http://localhost:3000/buscar
//    →  { "recibi": {} }
//
// 👀 http://localhost:3000/buscar?ciudad=rosario&limite=5
//    →  { "recibi": { "ciudad": "rosario", "limite": "5" } }
//
// 🗣️ También todo texto. Y si no mandás nada, req.query es un objeto
//    vacío — nunca es undefined.


// El patrón real: valores por defecto cuando no vienen
app.get("/productos", (req, res) => {
    const pagina  = Number(req.query.pagina) || 1;
    const limite  = Number(req.query.limite) || 10;

    res.json({ pagina, limite });
});
// 👀 /productos                      →  { "pagina": 1, "limite": 10 }
// 👀 /productos?pagina=3&limite=25   →  { "pagina": 3, "limite": 25 }


// ═══════════════════════════════════════════════════════════════════
//  FORMA 3 — req.body : los datos que van en el cuerpo
// ═══════════════════════════════════════════════════════════════════
// Es la única que NO se puede probar desde el navegador. Necesitás
// Postman, porque el body viaja con POST / PUT / PATCH.

app.post("/eco", (req, res) => {
    res.json({
        mensaje: "Esto es lo que me mandaste",
        recibi:  req.body
    });
});
// 👀 POST http://localhost:3000/eco
//    Body → raw → JSON:   { "nombre": "Ana", "edad": 25 }
//    →  { "mensaje": "...", "recibi": { "nombre": "Ana", "edad": 25 } }
//
// 🗣️ Acá SÍ se respetan los tipos: 25 llegó como número, no como "25".
//    JSON tiene tipos; la URL no.


// Las tres juntas, que es como se usan en la vida real
app.put("/usuarios/:id", (req, res) => {
    res.json({
        id:      req.params.id,   // de la URL       → a QUIÉN
        query:   req.query,       // después del ?   → CÓMO
        datos:   req.body         // del cuerpo      → CON QUÉ
    });
});
// 👀 PUT http://localhost:3000/usuarios/7?notificar=si
//    Body: { "nombre": "Ana Actualizada" }


app.use((req, res) => {
    res.status(404).json({ error: "Esa dirección no existe" });
});

app.listen(3000, () => {
    console.log("Servidor escuchando en http://localhost:3000");
});


// =====================================================================
//  ✅ RESUMEN
//
//    req.params   /usuarios/7            identifica el recurso   texto
//    req.query    /buscar?ciudad=rosario opcional: filtros       texto
//    req.body     { "nombre": "Ana" }    los datos en sí         con tipos
//
//  Regla práctica:
//    ¿QUIÉN?  → params      ¿CÓMO lo quiero?  → query
//    ¿CON QUÉ datos?  → body
// =====================================================================
