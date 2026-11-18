// =====================================================================
//  02 — Varias rutas y las formas de responder
//
//  Correlo así:   node 02-rutas-y-respuestas.js
//  ⚠️ Frená el servidor anterior con Ctrl+C: el puerto 3000 es uno solo.
// =====================================================================

import express from "express";

const app = express();


// ---------------------------------------------------------------------
//  2.1 — res.send() manda texto
// ---------------------------------------------------------------------

app.get("/", (req, res) => {
    res.send("¡Servidor funcionando!");
});
// 👀 http://localhost:3000/  →  ¡Servidor funcionando!
//    Content-Type: text/html


// ---------------------------------------------------------------------
//  2.2 — res.json() manda un objeto
// ---------------------------------------------------------------------
// Esta es la que vamos a usar el 95% del tiempo. Una API no devuelve
// texto para que lo lea una persona: devuelve datos para que los use
// otro programa.

app.get("/saludo", (req, res) => {
    res.json({ mensaje: "Hola" });
});
// 👀 http://localhost:3000/saludo  →  { "mensaje": "Hola" }
//    Content-Type: application/json
//
// 🗣️ res.json() hace dos cosas: convierte el objeto a texto JSON y
//    avisa en la cabecera que lo que viene es JSON. Por eso Postman y
//    el navegador te lo muestran indentado y con colores.


// ---------------------------------------------------------------------
//  2.3 — También podés mandar una lista
// ---------------------------------------------------------------------

app.get("/materias", (req, res) => {
    res.json(["Backend", "Frontend", "Bases de datos"]);
});
// 👀 ["Backend","Frontend","Bases de datos"]


// ---------------------------------------------------------------------
//  2.4 — Y objetos con estructura
// ---------------------------------------------------------------------

app.get("/info", (req, res) => {
    res.json({
        aplicacion: "Agenda UTN",
        version:    "1.0.0",
        autor:      "Cátedra de Backend",
        rutas:      ["/", "/saludo", "/materias", "/info"]
    });
});


// ---------------------------------------------------------------------
//  2.5 — Rutas anidadas
// ---------------------------------------------------------------------
// La URL puede tener varios tramos. Cada ruta es un texto exacto:
// "/api/estado" y "/api/estado/" son la misma; "/api/Estado" NO.

app.get("/api/estado", (req, res) => {
    res.json({ estado: "ok", hora: new Date().toISOString() });
});


// ---------------------------------------------------------------------
//  2.6 — El comodín del final: cuando nada coincidió
// ---------------------------------------------------------------------
// Express prueba las rutas EN ORDEN, de arriba hacia abajo, y se queda
// con la primera que coincide. Si llega hasta acá abajo es porque
// ninguna coincidió: la dirección no existe.
//
// ⚠️ Este bloque va SIEMPRE ÚLTIMO. Si lo ponés arriba, atrapa todo y
//    ninguna otra ruta se ejecuta nunca.

app.use((req, res) => {
    res.status(404).json({
        error: "Esa dirección no existe",
        pediste: req.originalUrl
    });
});
// 👀 http://localhost:3000/cualquier-cosa
//    →  { "error": "Esa dirección no existe", "pediste": "/cualquier-cosa" }


app.listen(3000, () => {
    console.log("Servidor escuchando en http://localhost:3000");
});


// =====================================================================
//  PARA PROBAR EN EL NAVEGADOR
//
//    http://localhost:3000/
//    http://localhost:3000/saludo
//    http://localhost:3000/materias
//    http://localhost:3000/info
//    http://localhost:3000/api/estado
//    http://localhost:3000/no-existe
//
//  El navegador solo sabe hacer GET. Para POST, PUT, PATCH y DELETE
//  necesitamos Postman.
// =====================================================================
