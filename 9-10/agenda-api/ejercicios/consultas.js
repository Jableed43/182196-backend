// =====================================================================
//  EJERCICIOS DE CONSULTAS — Mongoose
//
//  Antes de empezar, una vez:   npm run seed
//  Para corregir:               node ejercicios/verificar.js
//
//  Cada ejercicio es una función que tiene que DEVOLVER el resultado de
//  una consulta. No imprimas nada: el verificador se encarga.
//
//  Acordate del await: una consulta de Mongoose no devuelve documentos,
//  devuelve una promesa.
//
//  Los datos son los del seed: 6 contactos y 3 grupos.
//     rosario: Ana (28), Bruno (35), Franco (26)
//     cordoba: Carla (41), Diego (22)
//     mendoza: Elena (30)
// =====================================================================

import Contacto from "../src/models/contacto.js";

// Este import no se usa "a la vista", pero hace falta para el ejercicio 12:
// populate("grupo") necesita que el modelo Grupo esté registrado en Mongoose.
// Sin esta línea: Schema hasn't been registered for model "Grupo".
import "../src/models/grupo.js";


// ---------------------------------------------------------------------
//  1. Todos los contactos.
//     Pista: find() sin filtro trae todo.
// ---------------------------------------------------------------------
export const todos = async () => {
    // TODO (Ejercicio 1)
    return await Contacto.find()
};

console.log(todos())
// ---------------------------------------------------------------------
//  2. Sólo los contactos de rosario.
//     Pista: el filtro es un objeto { campo: valor }.
// ---------------------------------------------------------------------
export const deRosario = async () => {
    // TODO (Ejercicio 2)
    return await Contacto.find({ ciudad: "rosario" })
};

console.log(deRosario())
// ---------------------------------------------------------------------
//  3. Los de rosario que además tengan más de 27 años.
//     Pista: dos claves en el mismo objeto se cumplen las dos (es un AND).
//            Para "más de" se usa el operador $gt.
// ---------------------------------------------------------------------
export const deRosarioMayoresDe27 = async () => {
    // TODO (Ejercicio 3)
    return await Contacto.find({ ciudad: "rosario", edad: { $gt: 27 } })
};

console.log(deRosarioMayoresDe27())
// ---------------------------------------------------------------------
//  4. Los que tengan 30 años o más.
//     Pista: $gte es "mayor o igual".
// ---------------------------------------------------------------------
export const desde30 = async () => {
    // TODO (Ejercicio 4)
    return await Contacto.find({ edad: { $gte: 30 } })
};


// ---------------------------------------------------------------------
//  5. Los que tengan entre 25 y 40 años, los dos extremos incluidos.
//     Pista: $gte y $lte van juntos, dentro del mismo campo.
// ---------------------------------------------------------------------
export const entre25y40 = async () => {
    // TODO (Ejercicio 5)
    return await Contacto.find({ edad: { $gte: 25, $lte: 40 } })
};


// ---------------------------------------------------------------------
//  6. Los tres primeros, ordenados por nombre de la A a la Z.
//     Pista: .sort({ campo: 1 }) y .limit(n) se encadenan al find().
//            El orden importa: el verificador lo chequea.
// ---------------------------------------------------------------------
export const primerosTresPorNombre = async () => {
    // TODO (Ejercicio 6)
    return await Contacto.find().sort({ nombre: 1 }).limit(3)
};


// ---------------------------------------------------------------------
//  7. Todos, pero trayendo SÓLO el nombre y el email.
//     Que no venga ni el _id.
//     Pista: .select("campo otroCampo") elige, y un guión adelante
//            del nombre lo saca: "-_id".
// ---------------------------------------------------------------------
export const soloNombreYEmail = async () => {
    // TODO (Ejercicio 7)
    return await Contacto.find().select("nombre email -_id")
};


// ---------------------------------------------------------------------
//  8. UN contacto, el del email "carla.ruiz@mail.com".
//     Tiene que devolver un documento, no un array de uno.
//     Pista: findOne().
// ---------------------------------------------------------------------
export const porEmail = async () => {
    // TODO (Ejercicio 8)
    return await Contacto.findOne({ email: "carla.ruiz@mail.com" })
};

// ---------------------------------------------------------------------
//  9. Cuántos contactos hay de cordoba. Un número, no los documentos.
//     Pista: countDocuments().
// ---------------------------------------------------------------------
export const cuantosDeCordoba = async () => {
    // TODO (Ejercicio 9)
    return await Contacto.countDocuments({ciudad: "cordoba"})
};


// ---------------------------------------------------------------------
//  10. Los que NO son de rosario.
//      Pista: $ne es "distinto de".
// ---------------------------------------------------------------------
export const noSonDeRosario = async () => {
    // TODO (Ejercicio 10)
    return await Contacto.find({ ciudad: { $ne: "rosario" } })
};


// ---------------------------------------------------------------------
//  11. Los de rosario O de mendoza.
//      Pista: $in recibe una lista de valores aceptados.
// ---------------------------------------------------------------------
export const deRosarioOMendoza = async () => {
    // TODO (Ejercicio 11)
    return await Contacto.find({ ciudad: { $in: ["rosario", "mendoza"] } })
};


// ---------------------------------------------------------------------
//  12. Todos, con su grupo como documento completo y no como ObjectId.
//      Pista: .populate("grupo").
// ---------------------------------------------------------------------
export const conGrupo = async () => {
    // TODO (Ejercicio 12)
    return await Contacto.find().populate("grupo")
};
