// =====================================================================
//  00 — EXACTAMENTE el mismo servidor que 01, escrito en CommonJS
//
//  Correlo así:   node 00-mismo-servidor-commonjs.cjs
//
//  Está acá para que reconozcas el otro formato cuando lo veas.
//  No hay que elegir "el mejor": hay que saber en cuál está tu proyecto.
// =====================================================================


// ┌───────────────────────────────────────────────────────────────────┐
// │  ESM (moderno)              │  CommonJS (clásico)                 │
// ├─────────────────────────────┼─────────────────────────────────────┤
// │  import express from "..."  │  const express = require("...")     │
// │  export default app         │  module.exports = app               │
// │  archivos .js + .mjs        │  archivos .js + .cjs                │
// │  package.json:              │  package.json:                      │
// │    "type": "module"         │    sin "type", o "type":"commonjs"  │
// └─────────────────────────────┴─────────────────────────────────────┘
//
//  ⚠️ NO se mezclan en el mismo archivo.
//
//  Nuestro package.json dice "type": "module", así que TODOS los .js de
//  esta carpeta son ESM. Este archivo puede usar require() solo porque
//  la extensión .cjs lo saca de esa regla.


const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("¡Servidor funcionando (CommonJS)!");
});

app.listen(3000, () => {
    console.log("Servidor escuchando en http://localhost:3000");
});


// =====================================================================
//  Antes de copiar código de un proyecto a otro:
//  abrí el package.json y fijate si tiene "type": "module".
// =====================================================================
