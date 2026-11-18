// =====================================================================
//  EL SERVIDOR, DESDE CERO
//
//  Este archivo lo escribimos juntos en clase. Está casi vacío a
//  propósito: cada TODO es un paso.
//
//  Correlo así:   node servidor.js
//  Frenalo así:   Ctrl + C
//
//  Antes, una vez:  npm install  y  npm run seed
// =====================================================================


// ---------------------------------------------------------------------
//  TODO 1 — Traer Express
// ---------------------------------------------------------------------
// "express" no es un archivo nuestro: es un paquete que bajamos con
// npm install y vive en node_modules/. Va sin "./" y sin ".js".
//
//   import express from "express";


// ---------------------------------------------------------------------
//  TODO 2 — Crear la aplicación y avisarle que vamos a mandar JSON
// ---------------------------------------------------------------------
// express() devuelve un objeto: ESE objeto es el servidor.
// Y sin express.json(), req.body llega undefined y no avisa.
//
//   const app = express();
//   app.use(express.json());


// ---------------------------------------------------------------------
//  TODO 3 — Una ruta básica, para ver que el servidor contesta
// ---------------------------------------------------------------------
// Se lee: "cuando llegue un GET a /ping, ejecutá esta función".
// La función NO corre ahora: queda guardada, esperando.
//
//   req = lo que llegó       res = lo que contestamos
//
//   app.get("/ping", (req, res) => {
//       res.json({ mensaje: "pong" });
//   });


// ---------------------------------------------------------------------
//  TODO 4 — Ponerlo a escuchar
// ---------------------------------------------------------------------
// Esta es LA línea: sin ella el programa llega al final y termina.
// listen() le pide al sistema operativo el puerto 3000 y deja el
// proceso vivo esperando pedidos.
//
//   const PORT = 3000;
//   app.listen(PORT, () => {
//       console.log(`Escuchando en http://localhost:${PORT}`);
//   });
//
// Acá pará y probá  http://localhost:3000/ping  en el navegador.
// Con dos rutas menos ya tenés un servidor que anda.


// ---------------------------------------------------------------------
//  TODO 5 — Una ruta que consulte la base
// ---------------------------------------------------------------------
// Acá se juntan las dos mitades de la clase: la consulta de los
// ejercicios, ahora detrás de una URL.
//
// OJO: la ruta va ARRIBA del app.listen que acabás de escribir.
// El listen se queda siempre al final del archivo.
//
// Hay que importar arriba la conexión y los modelos:
//
//   import { conectarDB } from "./src/db.js";
//   import Contacto       from "./src/models/contacto.js";
//   import "./src/models/grupo.js";   // populate necesita el modelo registrado
//
// Y conectar ANTES de escuchar: si Express atiende antes de que la
// conexión esté lista, los primeros pedidos fallan. El await va arriba
// del app.listen.
//
//   await conectarDB();
//
// Tres cosas de la ruta:
//   - es async, porque la consulta se espera con await
//   - va dentro de try/catch: si la base falla, contestamos 500
//   - lo que viene por la query es TEXTO
//
//   app.get("/contactos", async (req, res) => {
//       try {
//           ...
//       } catch (error) {
//           ...
//       }
//   });


// ---------------------------------------------------------------------
//  TODO 6 — El 404, para cualquier dirección que no exista
// ---------------------------------------------------------------------
// Va después de todas las rutas y ARRIBA del app.listen: Express las
// prueba de arriba hacia abajo y se queda con la primera que coincide.
// Si esto estuviera antes que las otras rutas, se comería todo.
//
//   app.use((req, res) => {
//       ...
//   });


// =====================================================================
//  Para probarlo, con el servidor andando:
//
//    http://localhost:3000/ping
//    http://localhost:3000/contactos
//    http://localhost:3000/contactos?ciudad=rosario
//    http://localhost:3000/cualquier-cosa      → tiene que dar 404
//
//  La versión terminada está en  resuelto/servidor.js
// =====================================================================
