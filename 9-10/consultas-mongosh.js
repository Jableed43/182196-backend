// =====================================================================
//  CONSULTAS PARA PEGAR EN MONGOSH, DE A UNA
//
//  Este archivo no se ejecuta: se copia línea por línea.
//
//  Abrí la consola así, ya apuntando a la base:
//
//      mongosh agenda
//
//  Si la base está vacía o quedó hecha un desastre:
//
//      cd agenda-api && npm run seed
//
//  Debajo de cada consulta está el resultado que tiene que dar.
//  Todas fueron corridas contra la base agenda.
// =====================================================================


// ---------------------------------------------------------------------
//  Para arrancar: ver qué hay
// ---------------------------------------------------------------------

show collections
// contactos  grupos  contactovalidados  contactorels
//
// contactos y grupos son los nuestros. Las otras dos las dejaron los
// scripts del laboratorio (usan otro modelo para no pisar estos datos).

db.contactos.countDocuments()
// 6

db.contactos.findOne()
// el primer contacto completo: Ana Gómez, con su _id y su grupo


// ---------------------------------------------------------------------
//  1. Todos
// ---------------------------------------------------------------------

db.contactos.find()
// los 6. En mongosh find() muestra los documentos de a 20 y después
// pide "it" para seguir.

db.contactos.find().map(c => c.nombre)
// los 6 nombres, pero OJO con el orden:
//   [ 'Ana Gómez', 'Bruno Díaz', 'Carla Ruiz', 'Franco Lell', 'Diego Sosa', 'Elena Paz' ]
//
// Sin sort, el orden NO está garantizado: lo decide la base y puede
// cambiar. Si el orden importa, se pide con sort (punto 6).
//
// El .map() es sólo para que se lea cómodo en pantalla. No es parte de
// la consulta.


// ---------------------------------------------------------------------
//  2. Filtrar por un valor
// ---------------------------------------------------------------------

db.contactos.find({ ciudad: "rosario" }).count()
// 3

db.contactos.find({ ciudad: "rosario" }).map(c => c.nombre)
// [ 'Ana Gómez', 'Bruno Díaz', 'Franco Lell' ]


// ---------------------------------------------------------------------
//  3. Dos condiciones: es un AND
// ---------------------------------------------------------------------

db.contactos.find({ ciudad: "rosario", edad: { $gt: 27 } }).map(c => c.nombre)
// [ 'Ana Gómez', 'Bruno Díaz' ]
//
// Franco también es de rosario, pero tiene 26: $gt es "mayor que", no
// "mayor o igual".


// ---------------------------------------------------------------------
//  4. Mayor o igual
// ---------------------------------------------------------------------

db.contactos.find({ edad: { $gte: 30 } }).map(c => c.nombre)
// [ 'Bruno Díaz', 'Carla Ruiz', 'Elena Paz' ]
//
// Elena tiene 30 justos y entra. Con $gt quedaba afuera: probalo.


// ---------------------------------------------------------------------
//  5. Un rango: los dos operadores en el mismo campo
// ---------------------------------------------------------------------

db.contactos.find({ edad: { $gte: 25, $lte: 40 } }).map(c => c.nombre)
// Ana, Bruno, Franco y Elena, en el orden que quiera la base.
//
// Quedan afuera Carla (41) y Diego (22).


// ---------------------------------------------------------------------
//  6. Ordenar y limitar
// ---------------------------------------------------------------------

db.contactos.find().sort({ nombre: 1 }).limit(3).map(c => c.nombre)
// [ 'Ana Gómez', 'Bruno Díaz', 'Carla Ruiz' ]
//
// 1 es de la A a la Z, -1 al revés. Cambiá el 1 por -1 y mirá.

db.contactos.find().sort({ edad: -1 }).limit(1).map(c => `${c.nombre} (${c.edad})`)
// [ 'Carla Ruiz (41)' ]
//
// Ordenar al revés y limitar a 1 es cómo se pide "el más grande".


// ---------------------------------------------------------------------
//  7. Traer sólo algunos campos
// ---------------------------------------------------------------------

db.contactos.find({}, { nombre: 1, email: 1 }).toArray()[0]
// { _id: ObjectId('...'), nombre: 'Ana Gómez', email: 'ana.gomez@mail.com' }
//
// El _id viene SIEMPRE, aunque no lo pidas.

db.contactos.find({}, { nombre: 1, email: 1, _id: 0 }).toArray()[0]
// { nombre: 'Ana Gómez', email: 'ana.gomez@mail.com' }
//
// Con _id: 0 se va. Es el único campo que se puede sacar mientras los
// otros se piden con 1.


// ---------------------------------------------------------------------
//  8. Uno solo
// ---------------------------------------------------------------------

db.contactos.findOne({ email: "carla.ruiz@mail.com" }).nombre
// Carla Ruiz

db.contactos.find({ email: "carla.ruiz@mail.com" }).toArray()
// [ { ... } ]   <- un ARRAY de un elemento

db.contactos.findOne({ email: "no-existe@mail.com" })
// null

db.contactos.find({ email: "no-existe@mail.com" }).toArray()
// [ ]
//
// Estas cuatro juntas son la diferencia entera: findOne da un documento
// o null; find da un array, vacío si no encontró nada.


// ---------------------------------------------------------------------
//  9. Contar sin traer los documentos
// ---------------------------------------------------------------------

db.contactos.countDocuments({ ciudad: "cordoba" })
// 2
//
// La cuenta la hace la base. Traer los documentos para contarlos del
// lado de la app es traer datos al vicio.


// ---------------------------------------------------------------------
//  10. Distinto de
// ---------------------------------------------------------------------

db.contactos.find({ ciudad: { $ne: "rosario" } }).map(c => c.nombre)
// [ 'Carla Ruiz', 'Diego Sosa', 'Elena Paz' ]


// ---------------------------------------------------------------------
//  11. Cualquiera de una lista
// ---------------------------------------------------------------------

db.contactos.find({ ciudad: { $in: ["rosario", "mendoza"] } }).count()
// 4

db.contactos.find({ ciudad: { $nin: ["rosario", "mendoza"] } }).map(c => c.nombre)
// [ 'Carla Ruiz', 'Diego Sosa' ]
//
// $nin es el contrario de $in.


// ---------------------------------------------------------------------
//  12. El grupo: acá se ve para qué sirve populate
// ---------------------------------------------------------------------

db.contactos.findOne().grupo
// ObjectId('...')
//
// Guardado está sólo el id. Para saber el nombre del grupo hay que ir
// a buscarlo a la otra colección.

db.grupos.findOne({ _id: db.contactos.findOne().grupo }).nombre
// familia
//
// Eso son DOS consultas hechas a mano. Es exactamente lo que hace
// populate("grupo") en Mongoose, en una línea.

// Y así se hace del todo en mongosh, con aggregate:
db.contactos.aggregate([
  { $lookup: { from: "grupos", localField: "grupo", foreignField: "_id", as: "grupo" } },
  { $unwind: "$grupo" },
  { $project: { _id: 0, nombre: 1, "grupo.nombre": 1 } },
  { $limit: 2 }
])
// [ { nombre: 'Ana Gómez',  grupo: { nombre: 'familia' } },
//   { nombre: 'Bruno Díaz', grupo: { nombre: 'trabajo' } } ]
//
// Comparalo con la línea de Mongoose:
//     Contacto.find().populate("grupo")
// Lo mismo, pero quien lo escribe no tiene que saber $lookup.


// =====================================================================
//  Después de esto, los mismos 12 en Mongoose desde Node:
//      agenda-api/ejercicios/consultas.js
//
//  Es la misma consulta con await adelante y el modelo en vez de
//  db.contactos.
// =====================================================================
