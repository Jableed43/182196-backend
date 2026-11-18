// =====================================================================
//  EL SERVIDOR, DESDE CERO — versión terminada
//
//  Correlo así:   node resuelto/servidor.js
//  Frenalo así:   Ctrl + C
//
//  Son 4 rutas y 6 pasos. Nada más. Lo grande viene en src/index.js,
//  que es a dónde llegamos la clase que viene.
// =====================================================================


// ---------------------------------------------------------------------
//  Paso 1 — Traer Express, la conexión y el modelo
// ---------------------------------------------------------------------
import express from "express";

import { conectarDB } from "../src/db.js";
import Contacto       from "../src/models/contacto.js";

// Este import no se usa a la vista, pero populate("grupo") necesita que
// el modelo Grupo esté registrado en Mongoose. Sin él:
// Schema hasn't been registered for model "Grupo".
import "../src/models/grupo.js";


// ---------------------------------------------------------------------
//  Paso 2 — Crear la aplicación
// ---------------------------------------------------------------------
const app = express();

// Sin esta línea, req.body llega undefined en los POST. Y no avisa.
app.use(express.json());


// ---------------------------------------------------------------------
//  Paso 3 — Una ruta básica
// ---------------------------------------------------------------------
// Sirve para una sola cosa, pero importante: saber si el servidor está
// vivo, sin depender de la base.
app.get("/ping", (req, res) => {
    res.json({ mensaje: "pong" });
});


// ---------------------------------------------------------------------
//  Paso 4 — Una ruta que consulta la base
// ---------------------------------------------------------------------
// Acá se juntan las dos mitades de la clase.
app.get("/contactos", async (req, res) => {
    try {
        // Lo que viene por la query es TEXTO, y puede no venir.
        // Si no vino nada, el filtro queda {} y find({}) trae todo.
        const filtro = {};
        if (req.query.ciudad) filtro.ciudad = req.query.ciudad;

        const contactos = await Contacto
            .find(filtro)
            .populate("grupo", "nombre color")
            .sort({ nombre: 1 });

        res.json(contactos);

    } catch (error) {
        // Si la base se cayó, la culpa es nuestra: 500.
        console.error(error);
        res.status(500).json({ error: "Se rompió el servidor" });
    }
});


// ---------------------------------------------------------------------
//  Paso 5 — El 404
// ---------------------------------------------------------------------
// Va ÚLTIMO. Express prueba las rutas de arriba hacia abajo y se queda
// con la primera que coincide; este app.use() no pide dirección, así que
// coincide con todo. Si estuviera arriba, se comería las otras rutas.
app.use((req, res) => {
    res.status(404).json({
        error:   "Esa dirección no existe",
        pediste: `${req.method} ${req.originalUrl}`
    });
});


// ---------------------------------------------------------------------
//  Paso 6 — Primero la base, después el servidor
// ---------------------------------------------------------------------
// El await de acá arriba hace que app.listen() ni se ejecute hasta que
// la base contestó. Al revés, los primeros pedidos fallarían.
await conectarDB();

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Escuchando en http://localhost:${PORT}`);
});

// 👀 El cursor NO vuelve: el programa quedó corriendo. Eso está bien.
//
//    app.listen es lo único que lo mantiene vivo. Si borrás esta línea,
//    el programa llega al final y termina, sin error y sin aviso.
