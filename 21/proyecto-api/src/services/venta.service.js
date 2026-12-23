
import { dbFirebase } from "../config/firebase.js"
import Producto from "../models/producto.js"

const COLECCION = "ventas"

// Snapshot
const aObjeto = (snap) => {
    const datos = snap.data()

    return {
        id: snap.id, // El id no viene dentro de cada
        ...datos,
        fecha: datos.fecha.toDate() // timestamp -> date de JS
    }
}

