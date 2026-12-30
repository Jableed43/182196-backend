import { PORT } from "../../config/config.js";
import { nombreUnico } from "./nombre-unico.js";
import fs from "node:fs/promises"
import path from "node:path"

const CARPETA = process.env.CARPETA_IMAGENES || "uploads";
const API_URL = process.env.API_URL || `http://localhost:${PORT}`

export const subir = async (file) => {
    const nombre = nombreUnico(file.originalname)

    await fs.mkdir(CARPETA, {recursive: true})
    await fs.writeFile(path.join(CARPETA, nombre), file.buffer)

    return `${API_URL}/${CARPETA}/${nombre}`
}

export const borrar = async (url) => {
    const nombre = path.basename(new URL(url).pathname)
    await fs.rm(path.join(CARPETA, nombre), {force: true})
}