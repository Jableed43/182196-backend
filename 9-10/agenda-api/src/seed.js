// =====================================================================
//  src/seed.js — dejar la base en un estado conocido
//
//  Correlo así:   npm run seed
//
//  "Seed" = semilla. Es un script que borra todo y vuelve a cargar los
//  datos de arranque. Sirve para que todos empecemos igual, y para
//  volver atrás cuando la práctica dejó la base hecha un desastre.
// =====================================================================

import mongoose from "mongoose";
import { conectarDB } from "./db.js";
import Grupo from "./models/grupo.js";
import Contacto from "./models/contacto.js";

await conectarDB();

// Borrar primero los contactos: apuntan a los grupos.
await Contacto.deleteMany({});
await Grupo.deleteMany({});
console.log("🧹 Colecciones vaciadas");

// Los índices de unique se crean acá, con la base limpia.
await Grupo.syncIndexes();
await Contacto.syncIndexes();

const [familia, trabajo, facultad] = await Grupo.create([
    { nombre: "familia",  color: "verde" },
    { nombre: "trabajo",  color: "azul"  },
    { nombre: "facultad", color: "rojo"  }
]);

await Contacto.create([
    { nombre: "Ana Gómez",   email: "ana.gomez@mail.com",   telefono: "341-5551001", ciudad: "rosario", edad: 28, grupo: familia._id  },
    { nombre: "Bruno Díaz",  email: "bruno.diaz@mail.com",  telefono: "341-5551002", ciudad: "rosario", edad: 35, grupo: trabajo._id  },
    { nombre: "Carla Ruiz",  email: "carla.ruiz@mail.com",  telefono: "351-5551003", ciudad: "cordoba", edad: 41, grupo: trabajo._id  },
    { nombre: "Diego Sosa",  email: "diego.sosa@mail.com",  telefono: "351-5551004", ciudad: "cordoba", edad: 22, grupo: facultad._id },
    { nombre: "Elena Paz",   email: "elena.paz@mail.com",   telefono: "261-5551005", ciudad: "mendoza", edad: 30, grupo: familia._id  },
    { nombre: "Franco Lell", email: "franco.lell@mail.com", telefono: "341-5551006", ciudad: "rosario", edad: 26, grupo: familia._id  }
]);

console.log(`🌱 Cargados ${await Grupo.countDocuments()} grupos y ${await Contacto.countDocuments()} contactos`);
console.log("   ciudad : rosario 3 · cordoba 2 · mendoza 1");
console.log("   grupo  : familia 3 · trabajo 2 · facultad 1");

await mongoose.connection.close();
