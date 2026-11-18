// =====================================================================
//  04 — Relaciones y populate
//
//  Correlo así:   node 04-relaciones.js
// =====================================================================

import mongoose from "mongoose";

await mongoose.connect("mongodb://localhost:27017/agenda_lab");
console.log("✅ Conectado\n");


// ═══════════════════════════════════════════════════════════════════
//  LA DECISIÓN DE FONDO: embeber o referenciar
// ═══════════════════════════════════════════════════════════════════
//
//  Mongo no tiene JOIN. Cuando dos datos se relacionan, hay dos caminos:
//
//                    EMBEBER                    REFERENCIAR
//   Se ve como   { grupo: { nombre:      { grupo: ObjectId("6aa0...") }
//                   "familia" } }
//   Para leerlo  ✅ ya viene, 1 consulta   ❌ hace falta una 2da consulta
//   Para cambiar ❌ hay que tocar TODOS    ✅ se cambia en un solo lugar
//                   los que lo repiten
//   Conviene si  el dato es propio,        el dato es otra entidad, con
//                chico y no se repite      vida propia, y se comparte
//
//  💡 La regla práctica:
//     ¿el dato PERTENECE al documento y casi no cambia?  → embebido
//     ¿el dato ES otra entidad que muchos comparten?     → referencia
//
//  Un grupo ("familia") lo comparten muchos contactos, y si le cambio
//  el nombre quiero cambiarlo una sola vez. → REFERENCIA.


// ═══════════════════════════════════════════════════════════════════
//  Los dos modelos
// ═══════════════════════════════════════════════════════════════════

const grupoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, unique: true, trim: true },
    color:  { type: String, default: "gris" }
});

const contactoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    email:  { type: String, required: true, lowercase: true, trim: true },

    // ⭐ LA REFERENCIA
    grupo: {
        type: mongoose.Schema.Types.ObjectId,   // guardamos un _id
        ref:  "Grupo"                            // de la colección de este modelo
    }
});

//  🗣️ `ref: "Grupo"` no crea ninguna restricción en la base. Mongo NO
//     va a impedirte guardar un _id que no existe — no hay FOREIGN KEY
//     acá, a diferencia de MySQL.
//
//     `ref` es una ANOTACIÓN para Mongoose: le dice a qué modelo tiene
//     que ir a buscar cuando le pidas un populate. Nada más.

const Grupo    = mongoose.model("Grupo", grupoSchema);
const Contacto = mongoose.model("ContactoRel", contactoSchema);

await Contacto.deleteMany({});
await Grupo.deleteMany({});


// ═══════════════════════════════════════════════════════════════════
//  Cargar los datos
// ═══════════════════════════════════════════════════════════════════

const [familia, trabajo, facultad] = await Grupo.create([
    { nombre: "familia",  color: "verde" },
    { nombre: "trabajo",  color: "azul"  },
    { nombre: "facultad", color: "rojo"  }
]);

console.log("Grupos creados:", (await Grupo.countDocuments()));   // 👀 3

await Contacto.create([
    { nombre: "Ana Gómez",   email: "ana.gomez@mail.com",   grupo: familia._id  },
    { nombre: "Bruno Díaz",  email: "bruno.diaz@mail.com",  grupo: trabajo._id  },
    { nombre: "Carla Ruiz",  email: "carla.ruiz@mail.com",  grupo: trabajo._id  },
    { nombre: "Diego Sosa",  email: "diego.sosa@mail.com",  grupo: facultad._id },
    { nombre: "Elena Paz",   email: "elena.paz@mail.com",   grupo: familia._id  },
    { nombre: "Franco Lell", email: "franco.lell@mail.com", grupo: familia._id  }
]);

console.log("Contactos creados:", await Contacto.countDocuments());   // 👀 6
// familia 3 · trabajo 2 · facultad 1

// 🗣️ Fijate que guardamos `familia._id`, no `"familia"`.
//    Lo que viaja a la base es el ObjectId.


// ═══════════════════════════════════════════════════════════════════
//  SIN populate: lo que hay guardado de verdad
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- sin populate ---");

const crudo = await Contacto.findOne({ nombre: "Ana Gómez" });
console.log(crudo.nombre, "→ grupo:", crudo.grupo);
// 👀 Ana Gómez → grupo: new ObjectId('6aa0...')
//
// 🗣️ Eso es lo que está en la base. Un número. Al cliente de la API
//    esto no le sirve para nada: quiere saber que es "familia".


// ═══════════════════════════════════════════════════════════════════
//  ⭐ CON populate
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- con populate ---");

const lleno = await Contacto.findOne({ nombre: "Ana Gómez" }).populate("grupo");
console.log(lleno.nombre, "→ grupo:", lleno.grupo.nombre, "·", lleno.grupo.color);
// 👀 Ana Gómez → grupo: familia · verde
//
// 🗣️ populate REEMPLAZA el ObjectId por el documento completo.


// Solo los campos que te interesan del otro documento
console.log("\n--- populate selectivo ---");

const conNombreSolo = await Contacto
    .find()
    .populate("grupo", "nombre")     // del grupo, traeme solo el nombre
    .select("nombre grupo");

conNombreSolo.forEach(c => console.log(`   ${c.nombre.padEnd(14)} ${c.grupo.nombre}`));


// ═══════════════════════════════════════════════════════════════════
//  ⚠️ populate NO ES UN JOIN
// ═══════════════════════════════════════════════════════════════════
//
//  Se parece a un JOIN de SQL, pero el mecanismo es otro:
//
//    JOIN de SQL     →  la base une las tablas y devuelve el resultado.
//                       UN viaje.
//
//    populate        →  Mongoose hace la consulta de contactos, mira
//                       qué _id de grupo aparecieron, hace UNA SEGUNDA
//                       CONSULTA a grupos, y pega los resultados
//                       del lado de Node. DOS viajes.
//
//  Por eso hay una regla que sale de acá:

console.log("\n--- lo que NO hay que hacer ---");

// ❌ Un populate por cada contacto = 1 + 6 consultas
//
//    for (const c of await Contacto.find()) {
//        await c.populate("grupo");
//    }
//
// ✅ Un solo populate para todos = 2 consultas, siempre
//
const todos = await Contacto.find().populate("grupo");
console.log(`   ${todos.length} contactos con su grupo, en 2 consultas`);
// 👀 6 contactos con su grupo, en 2 consultas
//
// 🗣️ Con 6 contactos no se nota. Con 10.000 se cae el servidor.
//    Esto tiene nombre propio: el "problema N+1".


// ═══════════════════════════════════════════════════════════════════
//  Buscar POR el grupo
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- filtrar por grupo ---");

// El filtro va con el _id, no con el nombre: es lo que está guardado.
const deFamilia = await Contacto.find({ grupo: familia._id });
console.log("Contactos de familia:", deFamilia.length);          // 👀 3

// Si solo tenés el nombre, son dos pasos: buscás el grupo y después filtrás.
const g = await Grupo.findOne({ nombre: "trabajo" });
console.log("Contactos de trabajo :", await Contacto.countDocuments({ grupo: g._id }));  // 👀 2

// 🐞 Esto NO funciona:  Contacto.find({ "grupo.nombre": "familia" })
//    Devuelve [] sin error. En la base no hay ningún objeto "grupo" con
//    un campo "nombre" adentro: hay un ObjectId pelado. El populate
//    pasa DESPUÉS de que la búsqueda ya terminó.


// ═══════════════════════════════════════════════════════════════════
//  Cuántos hay en cada grupo
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- contactos por grupo ---");

const porGrupo = await Contacto.aggregate([
    { $group: { _id: "$grupo", cantidad: { $sum: 1 } } },
    { $sort:  { cantidad: -1 } }
]);

for (const fila of porGrupo) {
    const grupo = await Grupo.findById(fila._id);
    console.log(`   ${grupo.nombre.padEnd(10)} ${fila.cantidad}`);
}
// 👀 familia 3 · trabajo 2 · facultad 1
//
// 🗣️ El aggregate es EXACTAMENTE el de la clase 9. Mongoose te deja
//    usarlo igual: `Modelo.aggregate([ ...etapas ])`.


await mongoose.connection.close();
console.log("\n🔌 Cerrado");


// =====================================================================
//  ✅ LO DE HOY EN CUATRO LÍNEAS
//
//    1. Referenciar = guardar el _id del otro documento
//    2. `ref: "Modelo"` es una anotación para Mongoose, NO una FK:
//       Mongo te deja guardar un _id que no existe
//    3. populate() cambia el _id por el documento completo
//    4. populate son DOS consultas: nunca lo pongas adentro de un loop
// =====================================================================
