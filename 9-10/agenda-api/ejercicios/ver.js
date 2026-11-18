// =====================================================================
//  VER el resultado de UN ejercicio
//
//  Correlo así:
//      node ejercicios/ver.js 2            el ejercicio 2
//      node ejercicios/ver.js deRosario    por nombre, da igual
//      node ejercicios/ver.js 2 --json     el documento completo, sin recortar
//      node ejercicios/ver.js              la lista de los 12
//
//  Para mirar las soluciones en vez de tu archivo:
//      node ejercicios/ver.js 2 --soluciones
//
//  verificar.js te dice si está BIEN. Este te muestra QUÉ TRAJO.
// =====================================================================

import mongoose from "mongoose";
import { conectarDB } from "../src/db.js";

const args = process.argv.slice(2);
const flags = args.filter(a => a.startsWith("--"));
const pedido = args.find(a => !a.startsWith("--"));

const archivo = flags.includes("--soluciones") ? "./soluciones.js" : "./consultas.js";
const completo = flags.includes("--json");

// El orden es el de los ejercicios: el número de abajo es el que se escribe.
const EJERCICIOS = [
    "todos", "deRosario", "deRosarioMayoresDe27", "desde30",
    "entre25y40", "primerosTresPorNombre", "soloNombreYEmail", "porEmail",
    "cuantosDeCordoba", "noSonDeRosario", "deRosarioOMendoza", "conGrupo"
];

const tuyo = await import(archivo);

if (!pedido) {
    console.log(`\n  Ejercicios de ${archivo.replace("./", "")}:\n`);
    EJERCICIOS.forEach((n, i) => {
        const hecho = typeof tuyo[n] === "function";
        console.log(`   ${String(i + 1).padStart(2)}. ${n}${hecho ? "" : "   (falta exportarlo)"}`);
    });
    console.log(`\n  Mirá uno:  node ejercicios/ver.js 1\n`);
    process.exit(0);
}

// Acepta el número o el nombre.
const nombre = /^\d+$/.test(pedido) ? EJERCICIOS[Number(pedido) - 1] : pedido;

if (!nombre || typeof tuyo[nombre] !== "function") {
    console.log(`\n  No encontré "${pedido}". Corré "node ejercicios/ver.js" para ver la lista.\n`);
    process.exit(1);
}

await conectarDB();

// Un documento de Mongoose trae mucho ruido alrededor (el ObjectId es un buffer,
// viene __v, etc). Esto lo deja como se ve en Compass: datos y nada más.
const limpiar = (doc) => {
    if (doc === null || typeof doc !== "object") return doc;
    const o = JSON.parse(JSON.stringify(doc));   // ObjectId y Date quedan como texto
    if (completo) return o;
    const { __v, ...resto } = o;
    return resto;
};

console.log(`\n  ${nombre}()   ·   ${archivo.replace("./", "")}\n`);

try {
    const resultado = await tuyo[nombre]();

    if (resultado === undefined) {
        console.log("  Todavía no devolvés nada.");
        console.log("  Acordate del return, y del await adelante de la consulta.\n");

    } else if (resultado === null) {
        console.log("  null");
        console.log("  (findOne devuelve null cuando no encuentra nada; find devolvería [])\n");

    } else if (Array.isArray(resultado)) {
        console.log(`  ${resultado.length} documento(s):\n`);
        console.dir(resultado.map(limpiar), { depth: null, colors: true });
        console.log("");

    } else if (typeof resultado === "number") {
        console.log(`  ${resultado}   (un número, no documentos)\n`);

    } else if (typeof resultado?.then === "function") {
        console.log("  Devolviste una PROMESA, no el resultado.");
        console.log("  Falta el await adelante de la consulta.\n");

    } else {
        console.log("  un documento:\n");
        console.dir(limpiar(resultado), { depth: null, colors: true });
        console.log("");
    }

} catch (error) {
    console.log(`  Explotó: ${error.message}\n`);
}

await mongoose.connection.close();
