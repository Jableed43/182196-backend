// =====================================================================
//  01 — Conectarse a la base
//
//  Correlo así:   node 01-conectar.js
//
//  Todavía no hay Express acá. Solo Node hablándole a MongoDB.
//  Primero que la conexión funcione; después le colgamos el servidor.
// =====================================================================

import mongoose from "mongoose";


// ---------------------------------------------------------------------
//  La cadena de conexión
// ---------------------------------------------------------------------
//
//    mongodb://localhost:27017/agenda_lab
//    └──┬───┘   └───┬────┘ └─┬─┘ └───┬────┘
//    protocolo   máquina   puerto  BASE DE DATOS
//
//  Es la misma anatomía que una URL de HTTP, con otro protocolo y otro
//  puerto. 27017 es el puerto por defecto de MongoDB — igual que el 3306
//  era el de MySQL.
//
//  ⚠️ La base NO hace falta crearla antes. Mongo la crea sola la primera
//     vez que guardás algo. Si todavía no guardaste nada, no existe.

const MONGO_URI = "mongodb://localhost:27017/agenda_lab";


// ---------------------------------------------------------------------
//  Conectar
// ---------------------------------------------------------------------
// connect() devuelve una PROMESA: tarda, porque sale por la red.
// Por eso va con await, y el await va adentro de un try/catch.

try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Conectado a MongoDB");

} catch (error) {
    console.error("❌ No se pudo conectar:", error.message);
    process.exit(1);
}

// 🗣️ process.exit(1) corta el programa ahí mismo.
//    ¿Por qué? Porque una API sin base de datos no tiene sentido que
//    siga viva: cada pedido que le llegue va a fallar igual.
//    Es preferible que muera al arrancar, con un mensaje claro, y no
//    que quede corriendo rota.
//
//    El 1 significa "terminé mal". Un 0 sería "terminé bien".


// ---------------------------------------------------------------------
//  Ver qué hay del otro lado
// ---------------------------------------------------------------------
// mongoose.connection es el objeto de la conexión ya abierta.

console.log("   Base:", mongoose.connection.name);
console.log("   Host:", mongoose.connection.host, "puerto", mongoose.connection.port);

const colecciones = await mongoose.connection.db.listCollections().toArray();
console.log("   Colecciones:", colecciones.length === 0
    ? "(ninguna todavía)"
    : colecciones.map(c => c.name).join(", "));


// ---------------------------------------------------------------------
//  Cerrar
// ---------------------------------------------------------------------
// En un SCRIPT como este hay que cerrar, si no el programa queda vivo:
// la conexión abierta cuenta como "trabajo pendiente" para Node, igual
// que app.listen() en la clase pasada.
//
// ⚠️ En la API NO vamos a cerrar nunca: queremos que quede abierta.

await mongoose.connection.close();
console.log("🔌 Conexión cerrada");


// =====================================================================
//  👀 SALIDA ESPERADA
//
//    ✅ Conectado a MongoDB
//       Base: agenda_lab
//       Host: localhost puerto 27017
//       Colecciones: (ninguna todavía)
//    🔌 Conexión cerrada
//
//  Si MongoDB no está corriendo:
//    ❌ No se pudo conectar: connect ECONNREFUSED 127.0.0.1:27017
//
//  ECONNREFUSED = "no hay nadie escuchando en ese puerto".
//  Es el mismo error que daba el navegador cuando el servidor de la
//  clase pasada estaba apagado.
// =====================================================================
