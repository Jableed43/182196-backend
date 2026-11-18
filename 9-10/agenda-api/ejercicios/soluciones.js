// =====================================================================
//  SOLUCIONES de los ejercicios de consultas
//
//  Mirá esto DESPUÉS de intentarlo. El verificador no lo usa: corrige
//  contra los resultados esperados, así que podés chequearte sin abrir
//  este archivo.
// =====================================================================

import Contacto from "../src/models/contacto.js";

// Este import no se usa "a la vista", pero hace falta para el ejercicio 12:
// populate("grupo") necesita que el modelo Grupo esté registrado en Mongoose.
// Sin esta línea: Schema hasn't been registered for model "Grupo".
import "../src/models/grupo.js";


// 1. find() sin filtro trae toda la colección.
export const todos = async () => {
    return await Contacto.find();
};


// 2. El filtro es un objeto: { campo: valor }.
export const deRosario = async () => {
    return await Contacto.find({ ciudad: "rosario" });
};


// 3. Dos claves en el mismo objeto = AND. $gt es "mayor que" (27 queda afuera).
export const deRosarioMayoresDe27 = async () => {
    return await Contacto.find({ ciudad: "rosario", edad: { $gt: 27 } });
};


// 4. $gte: mayor o igual. Elena, con 30 justos, entra.
export const desde30 = async () => {
    return await Contacto.find({ edad: { $gte: 30 } });
};


// 5. Los dos operadores van juntos dentro del mismo campo.
export const entre25y40 = async () => {
    return await Contacto.find({ edad: { $gte: 25, $lte: 40 } });
};


// 6. sort y limit se encadenan. 1 es ascendente, -1 descendente.
export const primerosTresPorNombre = async () => {
    return await Contacto.find().sort({ nombre: 1 }).limit(3);
};


// 7. select elige campos; el guión los saca. El _id viene siempre
//    si no lo sacás a mano.
export const soloNombreYEmail = async () => {
    return await Contacto.find().select("nombre email -_id");
};


// 8. findOne devuelve UN documento, o null si no hay.
//    find() hubiera devuelto un array de uno.
export const porEmail = async () => {
    return await Contacto.findOne({ email: "carla.ruiz@mail.com" });
};


// 9. countDocuments cuenta en la base y devuelve un número.
//    Traer los documentos para hacer .length trae datos al vicio.
export const cuantosDeCordoba = async () => {
    return await Contacto.countDocuments({ ciudad: "cordoba" });
};


// 10. $ne: distinto de.
export const noSonDeRosario = async () => {
    return await Contacto.find({ ciudad: { $ne: "rosario" } });
};


// 11. $in: cualquiera de los valores de la lista.
export const deRosarioOMendoza = async () => {
    return await Contacto.find({ ciudad: { $in: ["rosario", "mendoza"] } });
};


// 12. populate reemplaza el ObjectId por el documento del grupo.
//     Es una consulta MÁS: Mongoose va a buscar los grupos aparte.
export const conGrupo = async () => {
    return await Contacto.find().populate("grupo");
};
