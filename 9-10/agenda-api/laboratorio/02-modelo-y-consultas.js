// =====================================================================
//  02 — El esquema, el modelo y las consultas
//
//  Correlo así:   node 02-modelo-y-consultas.js
//
//  Podés correrlo muchas veces: arranca borrando la colección.
// =====================================================================

import mongoose from "mongoose";

await mongoose.connect("mongodb://localhost:27017/agenda_lab");
console.log("✅ Conectado\n");


// ═══════════════════════════════════════════════════════════════════
//  EL SCHEMA — la forma que van a tener los documentos
// ═══════════════════════════════════════════════════════════════════
//
//  En la clase 8 vimos que MongoDB acepta CUALQUIER cosa: si escribías
//  "precoi" en vez de "precio", te lo guardaba igual, sin avisar.
//
//  Mongoose le pone reglas a esa libertad. El schema es el molde.

const contactoSchema = new mongoose.Schema({
    nombre:   String,
    email:    String,
    telefono: String,
    ciudad:   String,
    edad:     Number
});


// ═══════════════════════════════════════════════════════════════════
//  EL MODEL — la herramienta para trabajar con esa colección
// ═══════════════════════════════════════════════════════════════════

const Contacto = mongoose.model("Contacto", contactoSchema);

// 🗣️ Schema = el plano.  Model = la máquina que fabrica y busca.
//
// ⚠️ Fijate el nombre: escribimos "Contacto", en singular y con
//    mayúscula, y Mongoose va a usar la colección "contactos", en
//    minúscula y en plural. Lo pluraliza SOLO.
//
//    Contacto  →  colección "contactos"
//    Usuario   →  colección "usuarios"
//    Libro     →  colección "libros"
//
//    Es la fuente de confusión número uno cuando abrís Compass y no
//    encontrás la colección con el nombre que escribiste.


// Arrancamos de cero para que el script sea repetible
await Contacto.deleteMany({});


// ═══════════════════════════════════════════════════════════════════
//  CREATE — guardar documentos
// ═══════════════════════════════════════════════════════════════════

const ana = await Contacto.create({
    nombre:   "Ana Gómez",
    email:    "ana.gomez@mail.com",
    telefono: "341-5551001",
    ciudad:   "rosario",
    edad:     28
});

console.log("Creado:", ana.nombre, "· _id:", ana._id.toString());
// 👀 El _id lo puso Mongo, no nosotros. Es un ObjectId de 24 caracteres.
//
// 🗣️ create() hace dos cosas: arma el documento y lo guarda.
//    Devuelve el documento YA GUARDADO, con su _id puesto.


// Varios de una
await Contacto.create([
    { nombre: "Bruno Díaz",   email: "bruno.diaz@mail.com",   telefono: "341-5551002", ciudad: "rosario", edad: 35 },
    { nombre: "Carla Ruiz",   email: "carla.ruiz@mail.com",   telefono: "351-5551003", ciudad: "cordoba", edad: 41 },
    { nombre: "Diego Sosa",   email: "diego.sosa@mail.com",   telefono: "351-5551004", ciudad: "cordoba", edad: 22 },
    { nombre: "Elena Paz",    email: "elena.paz@mail.com",    telefono: "261-5551005", ciudad: "mendoza", edad: 30 },
    { nombre: "Franco Lell",  email: "franco.lell@mail.com",  telefono: "341-5551006", ciudad: "rosario", edad: 26 }
]);

console.log("Total en la base:", await Contacto.countDocuments());
// 👀 6


// ═══════════════════════════════════════════════════════════════════
//  READ — buscar
// ═══════════════════════════════════════════════════════════════════
//
//  Acá está la buena noticia: el filtro es EXACTAMENTE el mismo que
//  escribías en mongosh en las clases 8 y 9. No hay nada nuevo.

console.log("\n--- find() ---");

const todos = await Contacto.find();
console.log("find()                            →", todos.length);              // 👀 6

const deRosario = await Contacto.find({ ciudad: "rosario" });
console.log('find({ ciudad: "rosario" })       →', deRosario.length);           // 👀 3

const mayores = await Contacto.find({ edad: { $gte: 30 } });
console.log("find({ edad: { $gte: 30 } })      →", mayores.length);             // 👀 3

const rosarinosJovenes = await Contacto.find({ ciudad: "rosario", edad: { $lt: 30 } });
console.log("dos condiciones                   →", rosarinosJovenes.length);    // 👀 2

// 🗣️ $gte, $lt, $in, $or, $regex... todos los operadores de la clase 8
//    funcionan igual. Mongoose no inventó un lenguaje nuevo: le pasa
//    el filtro a MongoDB tal cual.


console.log("\n--- uno solo ---");

const bruno = await Contacto.findOne({ email: "bruno.diaz@mail.com" });
console.log("findOne()                         →", bruno.nombre);               // 👀 Bruno Díaz

const porId = await Contacto.findById(ana._id);
console.log("findById()                        →", porId.nombre);               // 👀 Ana Gómez

// ⭐ LA DIFERENCIA QUE HAY QUE TENER CLARA:
//
//    find()      →  SIEMPRE devuelve un ARRAY.
//                   Si no encontró nada, devuelve []  (array vacío)
//
//    findOne()   →  devuelve UN documento, o null
//    findById()  →  devuelve UN documento, o null

const nadie = await Contacto.find({ ciudad: "salta" });
const tampoco = await Contacto.findOne({ ciudad: "salta" });

console.log("find() sin resultados             →", nadie, "· es array:", Array.isArray(nadie));
console.log("findOne() sin resultados          →", tampoco);
// 👀 []  es array: true
// 👀 null
//
// 🐞 Por eso `if (!resultado)` funciona con findOne y NO con find:
//    un array vacío es "truthy" en JavaScript. Para find hay que
//    preguntar por resultado.length.


console.log("\n--- ordenar, limitar, elegir campos ---");

const dosMasGrandes = await Contacto
    .find()
    .sort({ edad: -1 })          // -1 descendente, 1 ascendente
    .limit(2)
    .select("nombre edad");      // solo estos campos (+ el _id, que viene siempre)

console.log(dosMasGrandes.map(c => `${c.nombre} (${c.edad})`).join(" · "));
// 👀 Carla Ruiz (41) · Bruno Díaz (35)
//
// 🗣️ Se encadenan como en mongosh. La consulta NO se ejecuta hasta el
//    await: recién ahí Mongoose la manda armada a MongoDB.


// ═══════════════════════════════════════════════════════════════════
//  UPDATE — modificar
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- update ---");

const actualizado = await Contacto.findByIdAndUpdate(
    ana._id,
    { telefono: "341-9999999" },
    { new: true }                 // ⚠️ mirá esta opción
);

console.log("Teléfono nuevo:", actualizado.telefono);
// 👀 341-9999999

// ⭐ { new: true } ES OBLIGATORIO EN LA PRÁCTICA.
//
//    Sin esa opción, findByIdAndUpdate devuelve el documento COMO ERA
//    ANTES del cambio. El cambio se hace igual, pero lo que te devuelve
//    es la foto vieja.
//
//    Si tu API responde con el resultado, el cliente ve el dato viejo y
//    parece que no se guardó nada. No da error: te miente en silencio.
//
//    Con { new: true } devuelve el documento YA actualizado.


// ═══════════════════════════════════════════════════════════════════
//  DELETE — borrar
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- delete ---");

const borrado = await Contacto.findByIdAndDelete(ana._id);
console.log("Borrado:", borrado.nombre);                       // 👀 Ana Gómez
console.log("Quedan:", await Contacto.countDocuments());       // 👀 5

// 🗣️ Devuelve el documento que borró — útil para confirmar qué se fue.
//    Si el _id no existía, devuelve null.


await mongoose.connection.close();
console.log("\n🔌 Cerrado");


// =====================================================================
//  ✅ LA TABLA DE EQUIVALENCIAS
//
//    mongosh (clase 8)                Mongoose (hoy)
//    ───────────────────────────────────────────────────────────────
//    db.contactos.find({})            Contacto.find()
//    db.contactos.findOne({...})      Contacto.findOne({...})
//    db.contactos.insertOne({...})    Contacto.create({...})
//    db.contactos.insertMany([...])   Contacto.create([...])
//    db.contactos.updateOne(...)      Contacto.findByIdAndUpdate(...)
//    db.contactos.deleteOne(...)      Contacto.findByIdAndDelete(...)
//    db.contactos.countDocuments()    Contacto.countDocuments()
//
//  Los FILTROS son idénticos. Lo que cambia es cómo se llama al método
//  y que ahora todo se hace con await.
// =====================================================================
