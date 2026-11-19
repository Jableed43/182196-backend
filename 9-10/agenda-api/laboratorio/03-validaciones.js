// =====================================================================
//  03 — Validaciones: que la base deje de aceptar cualquier cosa
//
//  Correlo así:   node 03-validaciones.js
//
//  Podés correrlo muchas veces: arranca limpiando.
// =====================================================================

import mongoose from "mongoose";

await mongoose.connect("mongodb://localhost:27017/agenda_lab");
console.log("✅ Conectado\n");


// ═══════════════════════════════════════════════════════════════════
//  EL SCHEMA CON REGLAS
// ═══════════════════════════════════════════════════════════════════
//
//  Antes cada campo era solo un tipo:      nombre: String
//  Ahora cada campo es un objeto de reglas: nombre: { type: String, ... }

const contactoSchema = new mongoose.Schema({

    nombre: {
        type:      String,
        required:  [true, "El nombre es obligatorio"],
        trim:      true,        // le saca los espacios de los bordes
        minlength: [3, "El nombre necesita al menos 3 caracteres"]
    },

    email: {
        type:      String,
        required:  [true, "El email es obligatorio"],
        unique:    true,        // ⚠️ esta NO es una validación. Ver abajo.
        lowercase: true,        // lo pasa a minúsculas antes de guardar
        trim:      true,
        match:     [/^\S+@\S+\.\S+$/, "Ese email no tiene forma de email"]
    },

    edad: {
        type: Number,
        min:  [18, "Tiene que ser mayor de edad"],
        max:  [120, "Esa edad no es posible"]
    },

    ciudad: {
        type:    String,
        enum:    ["rosario", "cordoba", "mendoza"],   // lista cerrada
        default: "rosario"
    },

    activo: {
        type:    Boolean,
        default: true
    },

    creado: {
        type:    Date,
        default: Date.now       // ⚠️ SIN paréntesis. Ver abajo.
    }
});

// ⭐ Date.now vs Date.now()
//
//    default: Date.now     →  le pasás LA FUNCIÓN. Mongoose la llama
//                             cuando se crea cada documento. ✅
//
//    default: Date.now()   →  la llamás VOS, ahora. Se guarda la hora
//                             en que arrancó el servidor, la misma para
//                             todos los documentos. ❌
//
//    Un paréntesis de diferencia y ningún error.


const Contacto = mongoose.model("ContactoValidado", contactoSchema);
await Contacto.deleteMany({});

// ⚠️ unique necesita que el índice exista. Mongoose lo crea en segundo
//    plano, así que en un script hay que esperarlo explícitamente.
//    En una API no hace falta: para cuando llega el primer pedido, ya está.
await Contacto.syncIndexes();


// ═══════════════════════════════════════════════════════════════════
//  LO QUE CUMPLE, ENTRA
// ═══════════════════════════════════════════════════════════════════

console.log("--- documento válido ---");

const ana = await Contacto.create({
    nombre: "  Ana Gómez  ",              // con espacios de más
    email:  "ANA.GOMEZ@Mail.com",         // con mayúsculas
    edad:   28
});

console.log("nombre :", JSON.stringify(ana.nombre));   // 👀 "Ana Gómez"  (trim)
console.log("email  :", ana.email);                    // 👀 ana.gomez@mail.com (lowercase)
console.log("email  :", ana.edad);  
console.log("ciudad :", ana.ciudad);                   // 👀 rosario  (default)
console.log("activo :", ana.activo);                   // 👀 true     (default)
console.log("creado :", ana.creado);   // 👀 true

// 🗣️ Tres cosas pasaron sin que las pidiéramos: le sacó los espacios,
//    lo pasó a minúsculas y completó ciudad, activo y creado.
//    El schema no solo revisa: también NORMALIZA.


// ═══════════════════════════════════════════════════════════════════
//  LO QUE NO CUMPLE, NO ENTRA
// ═══════════════════════════════════════════════════════════════════
//
//  Cuando una regla no se cumple, Mongoose LANZA un error y no guarda
//  nada. Por eso todo va adentro de un try/catch.

console.log("\n--- documento inválido ---");

try {
    await Contacto.create({
        nombre: "An",                 // muy corto (minlength 3)
        email:  "esto-no-es-un-mail", // no pasa el match
        edad:   15,                   // menor que el min
        ciudad: "salta"               // no está en el enum
    });

} catch (error) {
    console.log("Tipo de error :", error.name);          // 👀 ValidationError
    console.log("Campos que fallaron:");

    // error.errors es un objeto: una entrada por cada campo que falló
    for (const campo in error.errors) {
        console.log(`   • ${campo}: ${error.errors[campo].message}`);
    }
    console.log({error})
}

// 👀 ValidationError, con los CUATRO campos:
//      • nombre: El nombre necesita al menos 3 caracteres
//      • email:  Ese email no tiene forma de email
//      • edad:   Tiene que ser mayor de edad
//      • ciudad: `salta` is not a valid enum value for path `ciudad`.
//
// 🗣️ Los revisa TODOS y te los informa juntos. No corta en el primero.
//    Eso es lo que te permite responderle al cliente la lista completa
//    de lo que tiene que corregir, en vez de uno por vez.
//
// 💡 Los mensajes que escribimos nosotros salen tal cual. El de enum
//    sale en inglés porque no le pusimos uno propio.


console.log("\n--- falta un campo obligatorio ---");

try {
    await Contacto.create({ edad: 30 });   // sin nombre ni email
} catch (error) {
    console.log(Object.keys(error.errors).join(", "));
    console.log({error})
}
// 👀 email, nombre   (los dos que faltaban)


// ═══════════════════════════════════════════════════════════════════
//  ⭐ unique NO ES UNA VALIDACIÓN
// ═══════════════════════════════════════════════════════════════════
//
//  Se escribe al lado de required y match, así que parece una más.
//  No lo es.
//
//  required, min, match, enum  →  los revisa MONGOOSE, en Node,
//                                 antes de mandar nada a la base
//
//  unique                      →  le pide a MONGODB que cree un ÍNDICE
//                                 ÚNICO. Es la BASE la que rechaza
//
//  Consecuencia práctica: el error que tira es de otro tipo, y hay que
//  atraparlo distinto.

console.log("\n--- email repetido ---");

try {
    await Contacto.create({
        nombre: "Ana Impostora",
        email:  "ana.gomez@mail.com"     // ya existe
    });

} catch (error) {
    console.log("name :", error.name);   // 👀 MongoServerError  (NO ValidationError)
    console.log("code :", error.code);   // 👀 11000
    console.log("campo:", Object.keys(error.keyPattern).join(", "));  // 👀 email
}

// ⭐ 11000 es EL número que hay que reconocer: "clave duplicada".
//    Si en tu API solo atrapás ValidationError, este error se te escapa
//    al catch genérico y le respondés 500 al cliente — cuando en
//    realidad la culpa es de él, y corresponde un 400.


// ═══════════════════════════════════════════════════════════════════
//  ⭐ LOS UPDATES NO VALIDAN SOLOS
// ═══════════════════════════════════════════════════════════════════

console.log("\n--- update sin runValidators ---");

const sinValidar = await Contacto.findByIdAndUpdate(
    ana._id,
    { edad: 5 },              // 5 es menor que el min de 18
    { new: true }
);

console.log("edad guardada:", sinValidar.edad);
// 👀 5
//
// 🐞 SE GUARDÓ. Sin error, sin aviso. La regla min: 18 existe y no se
//    aplicó, porque los updates NO pasan por las validaciones del
//    schema salvo que se lo pidas.
//
//    create() y save() SÍ validan.  findByIdAndUpdate() NO.


console.log("\n--- el mismo update, con runValidators ---");

try {
    await Contacto.findByIdAndUpdate(
        ana._id,
        { edad: 5 },
        { new: true, runValidators: true }    // ⬅️ la opción que faltaba
    );
} catch (error) {
    console.log("Tipo :", error.name);                    // 👀 ValidationError
    console.log("Motivo:", error.errors.edad.message);    // 👀 Tiene que ser mayor de edad
}

// ✅ LA REGLA: en TODO update va { new: true, runValidators: true }.
//    Las dos juntas, siempre. Una para que te devuelva el dato nuevo,
//    la otra para que respete las reglas.


// Lo dejamos como corresponde
await Contacto.findByIdAndUpdate(ana._id, { edad: 28 }, { runValidators: true });


await mongoose.connection.close();
console.log("\n🔌 Cerrado");


// =====================================================================
//  ✅ LAS REGLAS DEL SCHEMA
//
//    required     el campo tiene que estar
//    default      valor automático si no lo mandan
//    min / max            rango para números
//    minlength / maxlength  largo para textos
//    match        formato, con expresión regular
//    enum         lista cerrada de valores permitidos
//    trim         le saca los espacios de los bordes
//    lowercase    lo pasa a minúsculas
//    unique       ❗ NO es validación: es un índice de MongoDB
//
//  ✅ LOS DOS ERRORES QUE HAY QUE DISTINGUIR
//
//    error.name === "ValidationError"   →  rompió una regla del schema
//                                          error.errors tiene el detalle
//
//    error.code === 11000               →  valor duplicado en un unique
//                                          error.keyPattern dice qué campo
//
//    Los dos son culpa del cliente  →  los dos se responden con 400.
// =====================================================================
