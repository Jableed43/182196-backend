
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, Timestamp, updateDoc } from "firebase/firestore"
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

// find
export const buscar = async (id) => {
    const snap = await getDoc(doc(dbFirebase, COLECCION, id))

    if(!snap.exists()) return null

    return aObjeto(snap)
}

// creacion
export const crear = async ({ productoId, cantidad }) => {
    const producto = await Producto.findById(productoId)

    if(!producto){
        const error = new Error(`No existe ningun producto con el id ${productoId}`);
        error.name = "ReglaDeNegocio";
        throw error;
    }

    // precio total de la venta lo calculamos nosotros acá
    const venta = {
        productoId: String(producto._id),
        nombreProducto: producto.nombre,
        cantidad: Number(cantidad),
        precioUnitario: producto.precio,
        total: producto.precio * Number(cantidad),
        entregada: false,
        fecha: Timestamp.now()
    }

    const referencia = await addDoc(collection(dbFirebase, COLECCION), venta)

    return await buscar(referencia.id)
}

export const listar = async (soloPendientes) => {
    const ventas = collection(dbFirebase, COLECCION)

    let consulta = query(ventas, orderBy("fecha", "desc"))

    if(soloPendientes){
        query(ventas, where("entregada", "==", false))
    }

    const snapshot = await getDocs(consulta)

    return snapshot.docs.map(aObjeto)
}

export const marcarEntregada = async (id) => {

    const venta = await buscar(id);

    if (!venta) return null;

    // ⭐ updateDoc toca SOLO los campos que le mandas, como un PATCH.
    //    El que reemplaza todo el documento es setDoc.
    await updateDoc(doc(dbFirebase, COLECCION, id), { entregada: true });

    // updateDoc no devuelve nada. Si queres el documento actualizado,
    // lo tenes que volver a leer.
    return await buscar(id);
};

export const eliminar = async (id) => {
    const venta = await buscar(id)

    if(!venta) return null

    await deleteDoc(doc(dbFirebase, COLECCION, id))

    return venta
}
