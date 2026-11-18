// =====================================================================
//  src/index.js — el servidor y las rutas
//
//  Correlo así:     npm run dev
//  Antes, una vez:  npm run seed
//
//  Las MISMAS rutas de la clase 10. Lo único que cambió es de dónde
//  salen los datos: antes de un array en memoria, ahora de MongoDB.
// =====================================================================

import express from "express";

import { conectarDB }   from "./db.js";
import { manejarError } from "./utils/manejarError.js";
import Grupo            from "./models/grupo.js";
import Contacto         from "./models/contacto.js";


// ⭐ PRIMERO la base, DESPUÉS el servidor.
//
//    Si Express empieza a atender pedidos antes de que la conexión
//    esté lista, los primeros van a fallar. Con el await acá arriba,
//    app.listen() ni siquiera se ejecuta hasta que la base respondió.
await conectarDB();

const app = express();
app.use(express.json());


// 🗣️ El traductor de errores vive en src/utils/manejarError.js.
//    Traduce los errores de Mongoose a códigos HTTP, y lo usan las
//    siete rutas. Está en su propio archivo para no repetir los
//    mismos tres if en cada una.


// ═══════════════════════════════════════════════════════════════════
//  READ — todos, con filtros opcionales
// ═══════════════════════════════════════════════════════════════════

app.get("/contactos", async (req, res) => {
    try {
        const { ciudad, activo } = req.query;

        // Armamos el filtro con lo que haya venido. Si no vino nada,
        // queda {} y find({}) trae todo.
        const filtro = {};
        if (ciudad) filtro.ciudad = ciudad;
        if (activo) filtro.activo = activo === "true";   // llega como texto

        const contactos = await Contacto
            .find(filtro)
            .populate("grupo", "nombre color")
            .sort({ nombre: 1 });

        res.status(200).json(contactos);

    } catch (error) {
        manejarError(error, res);
    }
});
// 👀 GET /contactos                  →  200 · 6
// 👀 GET /contactos?ciudad=rosario   →  200 · 3
// 👀 GET /contactos?ciudad=cordoba   →  200 · 2
// 👀 GET /contactos?ciudad=salta     →  200 · []  ← array vacío, NO un 404
//
// ⚠️ Toda ruta que toca la base es async, y todo async va en try/catch.
//    Sin el try/catch, un error de Mongoose deja la petición colgada
//    hasta que el cliente se cansa.


// ═══════════════════════════════════════════════════════════════════
//  READ — uno solo
// ═══════════════════════════════════════════════════════════════════

app.get("/contactos/:id", async (req, res) => {
    try {
        const contacto = await Contacto
            .findById(req.params.id)
            .populate("grupo", "nombre color");

        // findById devuelve null si no encontró: eso es un 404.
        if (!contacto) {
            return res.status(404).json({ error: "No existe ese contacto" });
        }

        res.status(200).json(contacto);

    } catch (error) {
        manejarError(error, res);
    }
});
// 👀 GET /contactos/<id válido>       →  200
// 👀 GET /contactos/6aa0000000000000000000aa  →  404  (bien formado, no existe)
// 👀 GET /contactos/abc               →  400  (ni siquiera es un id)
//
// ⭐ Esos dos últimos NO son lo mismo, y por eso el código es distinto:
//    404 = "buscamos y no está"
//    400 = "eso que mandaste no puede ser un id de ninguna manera"


// ═══════════════════════════════════════════════════════════════════
//  CREATE
// ═══════════════════════════════════════════════════════════════════

app.post("/contactos", async (req, res) => {
    try {
        const nuevo = await Contacto.create(req.body);
        res.status(201).json(nuevo);

    } catch (error) {
        manejarError(error, res);
    }
});
// 👀 POST con datos válidos       →  201 + el documento con su _id
// 👀 POST sin nombre ni email     →  400 + la lista de lo que falta
// 👀 POST con un email repetido   →  400 + el campo duplicado
//
// 🗣️ Mirá el tamaño del bloque. En la clase pasada validábamos a mano
//    con un montón de ifs. Ahora las reglas están en el schema y acá
//    solo queda create() y el catch. Eso es lo que gana Mongoose.


// ═══════════════════════════════════════════════════════════════════
//  UPDATE — PUT reemplaza / PATCH modifica
// ═══════════════════════════════════════════════════════════════════

app.put("/contactos/:id", async (req, res) => {
    try {
        // ⭐ findOneAndReplace, NO findOneAndUpdate.
        //    Reemplaza el documento entero: lo que no venga en el body
        //    se pierde. Eso es lo que PUT significa.
        const actualizado = await Contacto.findOneAndReplace(
            { _id: req.params.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!actualizado) {
            return res.status(404).json({ error: "No existe ese contacto" });
        }

        res.status(200).json(actualizado);

    } catch (error) {
        manejarError(error, res);
    }
});


app.patch("/contactos/:id", async (req, res) => {
    try {
        // Sin overwrite, findByIdAndUpdate hace un $set: pisa solo los
        // campos que vinieron y deja el resto.
        const actualizado = await Contacto.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!actualizado) {
            return res.status(404).json({ error: "No existe ese contacto" });
        }

        res.status(200).json(actualizado);

    } catch (error) {
        manejarError(error, res);
    }
});

// ⭐ EL MISMO BODY, LOS DOS MÉTODOS — verificado sobre Ana Gómez:
//
//    Body: { "nombre": "Ana Gomez", "email": "ana.gomez@mail.com" }
//
//                    telefono        ciudad     edad    grupo
//    ─────────────────────────────────────────────────────────────
//    antes           341-5551001     rosario     28     familia
//    PATCH           341-5551001     rosario     28     familia
//    PUT             ""              rosario     —      —
//
//    PUT borró la edad y el grupo, y volvió el teléfono al default.
//    La ciudad quedó en "rosario" porque ese es su valor por defecto,
//    no porque se haya conservado.
//
// 💡 Detalle: la respuesta del PATCH trae `grupo` como un ObjectId
//    pelado, no como objeto. Es normal: findByIdAndUpdate no hace
//    populate. Si lo querés poblado, se encadena .populate() después.
//
//
// ⭐ LAS DOS OPCIONES QUE VAN SIEMPRE:
//
//    { new: true }             devolveme el documento DESPUÉS del cambio.
//                              Sin esto te devuelve la foto vieja y
//                              parece que no se guardó nada.
//
//    { runValidators: true }   respetá las reglas del schema también acá.
//                              Sin esto, los updates se saltean TODAS
//                              las validaciones, sin avisar.


// ═══════════════════════════════════════════════════════════════════
//  DELETE
// ═══════════════════════════════════════════════════════════════════

app.delete("/contactos/:id", async (req, res) => {
    try {
        const borrado = await Contacto.findByIdAndDelete(req.params.id);

        if (!borrado) {
            return res.status(404).json({ error: "No existe ese contacto" });
        }

        res.status(204).end();

    } catch (error) {
        manejarError(error, res);
    }
});


// ═══════════════════════════════════════════════════════════════════
//  Los grupos
// ═══════════════════════════════════════════════════════════════════

app.get("/grupos", async (req, res) => {
    try {
        res.status(200).json(await Grupo.find().sort({ nombre: 1 }));
    } catch (error) {
        manejarError(error, res);
    }
});


// Cuántos contactos tiene cada grupo — el aggregate de la clase 9
app.get("/grupos/resumen", async (req, res) => {
    try {
        const resumen = await Contacto.aggregate([
            { $group: { _id: "$grupo", cantidad: { $sum: 1 } } },
            { $lookup: {
                from:         "grupos",     // ⚠️ el nombre REAL de la colección
                localField:   "_id",
                foreignField: "_id",
                as:           "datos"
            }},
            { $unwind: "$datos" },
            { $project: { _id: 0, grupo: "$datos.nombre", cantidad: 1 } },
            { $sort: { cantidad: -1 } }
        ]);

        res.status(200).json(resumen);

    } catch (error) {
        manejarError(error, res);
    }
});
// 👀 [ { cantidad: 3, grupo: "familia" },
//      { cantidad: 2, grupo: "trabajo" },
//      { cantidad: 1, grupo: "facultad" } ]
//
// 🗣️ $lookup es el "join" del aggregate. Lo mencionamos en la clase 9
//    y lo dejamos para después: acá está, y es lo mismo que hace
//    populate, pero adentro de la base en vez de en Node.
//
// ⚠️ Esta ruta va ANTES de cualquier /grupos/:id, si algún día la
//    agregamos: si no, "resumen" se toma como si fuera un id.


// ---------------------------------------------------------------------
//  Mapa y 404 — siempre al final
// ---------------------------------------------------------------------

app.get("/", (req, res) => {
    res.json({
        api: "Agenda con MongoDB",
        endpoints: [
            "GET    /contactos",
            "GET    /contactos?ciudad=rosario",
            "GET    /contactos/:id",
            "POST   /contactos",
            "PUT    /contactos/:id",
            "PATCH  /contactos/:id",
            "DELETE /contactos/:id",
            "GET    /grupos",
            "GET    /grupos/resumen"
        ]
    });
});

app.use((req, res) => {
    res.status(404).json({
        error: "Esa dirección no existe",
        pediste: `${req.method} ${req.originalUrl}`
    });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Agenda escuchando en http://localhost:${PORT}`);
});


// =====================================================================
//  ✅ LO QUE CAMBIÓ RESPECTO DE LA CLASE 10
//
//    Antes                          Ahora
//    ─────────────────────────────────────────────────────────────
//    let contactos = [...]          Contacto (modelo de Mongoose)
//    contactos.find(c => ...)       await Contacto.findById(...)
//    contactos.push(nuevo)          await Contacto.create(...)
//    contactos.splice(i, 1)         await Contacto.findByIdAndDelete(...)
//    ifs de validación a mano       las reglas del schema
//    (req, res) => {}               async (req, res) => {} + try/catch
//    id: 1, 2, 3...                 _id: ObjectId de 24 caracteres
//    se pierde al reiniciar         QUEDA
//
//  Las rutas son las mismas. El cliente no se entera de nada.
// =====================================================================
