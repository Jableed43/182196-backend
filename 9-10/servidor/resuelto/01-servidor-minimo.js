// =====================================================================
//  01 — El servidor más chico que existe
//
//  Correlo así:      node 01-servidor-minimo.js
//  Frenalo así:      Ctrl + C
// =====================================================================


// ---------------------------------------------------------------------
//  Paso 1 — Traer Express
// ---------------------------------------------------------------------
// "express" no es un archivo nuestro: es un paquete que bajamos con
// npm install y vive en node_modules/. Por eso el nombre va pelado,
// sin "./" y sin ".js".
import express from "express";


// ---------------------------------------------------------------------
//  Paso 2 — Crear la aplicación
// ---------------------------------------------------------------------
// express() devuelve un objeto. Ese objeto ES nuestro servidor.
// A partir de acá, todo lo que le pidamos al servidor se lo pedimos a `app`.
const app = express();


// ---------------------------------------------------------------------
//  Paso 3 — Definir una ruta
// ---------------------------------------------------------------------
// Se lee: "cuando llegue un GET a la dirección /, ejecutá esta función".
//
//   app.get(  "/",  (req, res) => { ... }  )
//        ▲     ▲              ▲
//        │     │              └─ qué hacer cuando llega
//        │     └──────────────── a qué dirección
//        └────────────────────── con qué método HTTP
//
//   req  = la petición que llegó  (qué pidió el cliente)
//   res  = la respuesta que vamos a mandar  (lo que le contestamos)
//
// La función NO se ejecuta ahora. Queda guardada, esperando.
app.get("/", (req, res) => {
    res.send("¡Servidor funcionando!");
});


// ---------------------------------------------------------------------
//  Paso 4 — Ponerlo a escuchar
// ---------------------------------------------------------------------
// Esta es LA línea. Sin ella el programa llega al final y termina.
//
// listen() le dice al sistema operativo: "reservame el puerto 3000 y
// avisame cada vez que llegue algo ahí". Eso deja el proceso vivo.
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

// 👀 En la terminal:  Servidor escuchando en http://localhost:3000
//    y el cursor NO vuelve. El programa quedó corriendo.
//
// 👀 En el navegador: http://localhost:3000  →  ¡Servidor funcionando!


// =====================================================================
//  El callback de listen() corre UNA sola vez, cuando el servidor arranca.
//  No corre por cada pedido que llega.
// =====================================================================
