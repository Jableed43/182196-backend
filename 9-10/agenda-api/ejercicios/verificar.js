// =====================================================================
//  VERIFICADOR de los ejercicios de consultas
//
//  Correlo así:   node ejercicios/verificar.js
//  Para corregir las soluciones:  node ejercicios/verificar.js soluciones
//
//  Corrige contra los resultados esperados, NO contra soluciones.js:
//  podés chequearte sin tener las respuestas delante.
// =====================================================================

import mongoose from "mongoose";
import { conectarDB } from "../src/db.js";

const archivo = process.argv[2] === "soluciones" ? "./soluciones.js" : "./consultas.js";
const tuyo = await import(archivo);

await conectarDB();

// Si la base está vacía, todos los ejercicios van a fallar por el mismo
// motivo y el error no ayuda. Mejor decirlo una vez y salir.
const Contacto = (await import("../src/models/contacto.js")).default;

if (await Contacto.countDocuments() === 0) {
    console.log("");
    console.log("  La base está vacía: antes de corregir hay que cargar los datos.");
    console.log("");
    console.log("      npm run seed");
    console.log("");
    await mongoose.connection.close();
    process.exit(1);
}

const nombres = (docs) => docs.map((d) => d.nombre).sort();

// Qué se espera de cada ejercicio. Sale del seed: si corriste npm run seed,
// estos son los datos.
const pruebas = [
    {
        n: 1, fn: "todos", pide: "los 6 contactos",
        chequear: (r) => esLista(r, 6) ?? igual(nombres(r),
            ["Ana Gómez", "Bruno Díaz", "Carla Ruiz", "Diego Sosa", "Elena Paz", "Franco Lell"])
    },
    {
        n: 2, fn: "deRosario", pide: "Ana, Bruno y Franco",
        chequear: (r) => esLista(r, 3) ?? igual(nombres(r), ["Ana Gómez", "Bruno Díaz", "Franco Lell"])
    },
    {
        n: 3, fn: "deRosarioMayoresDe27", pide: "Ana (28) y Bruno (35); Franco tiene 26",
        chequear: (r) => esLista(r, 2) ?? igual(nombres(r), ["Ana Gómez", "Bruno Díaz"])
    },
    {
        n: 4, fn: "desde30", pide: "Bruno (35), Carla (41) y Elena (30 justos)",
        chequear: (r) => esLista(r, 3) ?? igual(nombres(r), ["Bruno Díaz", "Carla Ruiz", "Elena Paz"])
    },
    {
        n: 5, fn: "entre25y40", pide: "Ana, Bruno, Elena y Franco; quedan afuera Carla (41) y Diego (22)",
        chequear: (r) => esLista(r, 4) ?? igual(nombres(r),
            ["Ana Gómez", "Bruno Díaz", "Elena Paz", "Franco Lell"])
    },
    {
        n: 6, fn: "primerosTresPorNombre", pide: "Ana, Bruno y Carla, EN ESE ORDEN",
        chequear: (r) => esLista(r, 3) ?? igual(r.map((d) => d.nombre),
            ["Ana Gómez", "Bruno Díaz", "Carla Ruiz"], "el orden importa: sort({ nombre: 1 })")
    },
    {
        n: 7, fn: "soloNombreYEmail", pide: "los 6, con nombre y email y sin _id",
        chequear: (r) => {
            const mal = esLista(r, 6);
            if (mal) return mal;
            const campos = Object.keys(r[0].toObject ? r[0].toObject() : r[0]).sort();
            return igual(campos, ["email", "nombre"],
                "select(\"nombre email -_id\"): el _id viene si no lo sacás");
        }
    },
    {
        n: 8, fn: "porEmail", pide: "Carla Ruiz, como documento y no como array",
        chequear: (r) => {
            if (r === undefined) return "SIN RESOLVER";
            if (Array.isArray(r)) return "devolviste un array: eso es find(), acá va findOne()";
            if (!r || !r.nombre) return "no devolviste un documento";
            return r.nombre === "Carla Ruiz" ? null : `devolviste a ${r.nombre}`;
        }
    },
    {
        n: 9, fn: "cuantosDeCordoba", pide: "el número 2",
        chequear: (r) => {
            if (r === undefined) return "SIN RESOLVER";
            if (Array.isArray(r)) return "devolviste los documentos: se pedía un número (countDocuments)";
            if (typeof r !== "number") return `devolviste un ${typeof r}, se esperaba un número`;
            return r === 2 ? null : `devolviste ${r}`;
        }
    },
    {
        n: 10, fn: "noSonDeRosario", pide: "Carla, Diego y Elena",
        chequear: (r) => esLista(r, 3) ?? igual(nombres(r), ["Carla Ruiz", "Diego Sosa", "Elena Paz"])
    },
    {
        n: 11, fn: "deRosarioOMendoza", pide: "Ana, Bruno, Elena y Franco",
        chequear: (r) => esLista(r, 4) ?? igual(nombres(r),
            ["Ana Gómez", "Bruno Díaz", "Elena Paz", "Franco Lell"])
    },
    {
        n: 12, fn: "conGrupo", pide: "los 6, con el grupo como documento (Ana → familia)",
        chequear: (r) => {
            const mal = esLista(r, 6);
            if (mal) return mal;
            const ana = r.find((d) => d.nombre === "Ana Gómez");
            if (!ana) return "no está Ana en el resultado";
            if (!ana.grupo) return "Ana no tiene grupo";
            if (!ana.grupo.nombre) return "el grupo sigue siendo un ObjectId: falta el populate";
            return ana.grupo.nombre === "familia" ? null : `el grupo de Ana dio "${ana.grupo.nombre}"`;
        }
    }
];

function esLista(r, cuantos) {
    if (r === undefined) return "SIN RESOLVER";
    if (!Array.isArray(r)) return `devolviste un ${r === null ? "null" : typeof r}, se esperaba un array`;
    if (r.length !== cuantos) return `trajo ${r.length}, se esperaban ${cuantos}`;
    return null;
}

function igual(a, b, ayuda = "") {
    const ok = a.length === b.length && a.every((x, i) => x === b[i]);
    return ok ? null : `dio [${a.join(", ")}]${ayuda ? " · " + ayuda : ""}`;
}

let bien = 0;
let sinResolver = 0;
console.log(`\nCorrigiendo ${archivo.replace("./", "")}\n`);

for (const p of pruebas) {
    let motivo;
    try {
        const fn = tuyo[p.fn];
        motivo = typeof fn !== "function"
            ? `falta exportar la función ${p.fn}`
            : p.chequear(await fn());
    } catch (error) {
        motivo = `explotó: ${error.message}`;
    }

    if (motivo === null) {
        bien++;
        console.log(`  OK    ${String(p.n).padStart(2)}. ${p.fn}`);
    } else if (motivo === "SIN RESOLVER") {
        sinResolver++;
        console.log(`  --    ${String(p.n).padStart(2)}. ${p.fn}  (sin resolver: ${p.pide})`);
    } else {
        console.log(`  MAL   ${String(p.n).padStart(2)}. ${p.fn}`);
        console.log(`           se esperaba: ${p.pide}`);
        console.log(`           ${motivo}`);
    }
}

const total = pruebas.length;
console.log(`\n  ${bien}/${total} bien · ${sinResolver} sin resolver · ${total - bien - sinResolver} con error\n`);

if (bien === total) console.log("  Todos. A la segunda parte de la clase.\n");

await mongoose.connection.close();
