// =====================================================================
//  storage/local.js - el adaptador del disco
//
//  Dos funciones: subir(file) y borrar(url). ACORDATE DE ESO, porque
//  el otro adaptador exporta EXACTAMENTE LAS MISMAS DOS.
// =====================================================================

import fs from "node:fs/promises";
import path from "node:path";
import { nombreUnico } from "../nombre-unico.js";


const CARPETA = process.env.CARPETA_IMAGENES || "uploads";
const API_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;


export const subir = async (file) => {

    const nombre = nombreUnico(file.originalname);

    await fs.mkdir(CARPETA, { recursive: true });
    await fs.writeFile(path.join(CARPETA, nombre), file.buffer);

    return `${API_URL}/${CARPETA}/${nombre}`;
};


export const borrar = async (url) => {

    const nombre = path.basename(new URL(url).pathname);

    await fs.rm(path.join(CARPETA, nombre), { force: true });
};


// =====================================================================
//  ESTE ADAPTADOR NECESITA UNA LINEA EN TU index.js
//
//      app.use(`/${CARPETA}`, express.static(CARPETA));
//
//  express.static sirve archivos tal cual estan: lo que este en
//  uploads/foto.jpg se puede pedir en
//  http://localhost:3000/uploads/foto.jpg
//
//  SIN ESA LINEA, la URL que devolvemos aca da 404: el archivo existe
//  en el disco, pero nadie lo publica.
//
//  Es la UNICA linea de tu proyecto que existe solo por este
//  adaptador. Con Supabase los archivos los sirve el storage, no tu
//  servidor.
//
//  ---------------------------------------------------------------------
//  Y POR QUE ESTO NO ALCANZA EN PRODUCCION - las tres razones:
//
//    1. SE BORRA EN CADA DEPLOY. El servidor se reconstruye de cero
//       (Render, Railway, un contenedor) y las imagenes no estan.
//    2. CON DOS SERVIDORES, LA IMAGEN ESTA EN UNO SOLO. La mitad de
//       las peticiones no la encuentra.
//    3. TU SERVIDOR GASTA TIEMPO Y ANCHO DE BANDA sirviendo archivos
//       en vez de responder la API.
//
//  Por eso existe un storage aparte. Pero el flujo se entiende aca,
//  gratis y sin cuenta.
// =====================================================================
