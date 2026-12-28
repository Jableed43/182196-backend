// =====================================================================
//  src/services/venta.service.js
// =====================================================================
//  ⭐ EL ARCHIVO DE LA CLASE. Las ventas viven en Firestore; los
//     productos siguen viviendo en Mongo. Las dos bases, en el mismo
//     service.
//
//  Mira la forma: es el mismo service de siempre (funciones sueltas que
//  se exportan, el controller no cambia en nada). Lo unico distinto es
//  con que hablan adentro.
// =====================================================================

import {
    collection,
    addDoc,
    getDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    Timestamp,
} from "firebase/firestore";

// 🔌 SI SE CAE EL WIFI: comenta el import de arriba y descomenta este.
//    Las mismas funciones, guardando en memoria. El resto del archivo
//    no se toca ni una coma.
// import {
//     collection, addDoc, getDoc, getDocs, doc, updateDoc, deleteDoc,
//     query, where, orderBy, Timestamp,
// } from "../config/firestore-sin-internet.js";

import { dbFirebase } from "../config/firebase.js";
import Producto from "../models/producto.js";


// ---------------------------------------------------------------------
//  No hay modelo, no hay esquema: hay un nombre de coleccion
// ---------------------------------------------------------------------
//  En Mongo escribiamos models/producto.js con su schema. Aca la
//  coleccion se nombra en un string y se crea sola la primera vez que
//  le metes un documento.

const COLECCION = "ventas";


// ---------------------------------------------------------------------
//  Un snapshot de Firestore no es el documento
// ---------------------------------------------------------------------
//  getDoc/getDocs no devuelven los datos: devuelven un snapshot. Los
//  datos salen de .data(), y el id sale aparte, de .id.

const aObjeto = (snap) => {
    const datos = snap.data();

    return {
        id: snap.id,                          // ⭐ el id NO viene adentro de data()
        ...datos,
        fecha: datos.fecha.toDate(),          // ⭐ Timestamp de Firestore -> Date de JS
    };
};


// Se usa adentro de este archivo para poder devolver un 404 honesto.
// No tiene ruta propia: el front nunca pide una venta sola.

const buscar = async (id) => {
    const snap = await getDoc(doc(dbFirebase, COLECCION, id));

    // ⭐ No devuelve null cuando no existe: devuelve un snapshot vacio.
    //    Y exists es una FUNCION, con parentesis.
    if (!snap.exists()) return null;

    return aObjeto(snap);
};


// ---------------------------------------------------------------------
//  CREATE — addDoc
// ---------------------------------------------------------------------

export const crear = async ({ productoId, cantidad }) => {

    // ⭐ LAS DOS BASES. El producto sale de Mongo...
    const producto = await Producto.findById(productoId);

    if (!producto) {
        const error = new Error(`No existe ningun producto con el id ${productoId}`);
        error.name = "ReglaDeNegocio";
        throw error;
    }

    // ...y el total lo calcula el servidor, con el precio de Mongo.
    // Si el front manda un total, no nos importa: no lo leemos.
    const venta = {
        productoId: String(producto._id),
        nombreProducto: producto.nombre,       // copiado, no referenciado: ver el cierre
        cantidad: Number(cantidad),
        precioUnitario: producto.precio,
        total: producto.precio * Number(cantidad),
        entregada: false,
        fecha: Timestamp.now(),
    };

    // ...y la venta se guarda en Firestore.
    const referencia = await addDoc(collection(dbFirebase, COLECCION), venta);

    // ⭐ addDoc devuelve el id, NO el documento. Lo volvemos a leer, igual
    //    que hicimos en la clase 20 despues de crear un producto.
    return await buscar(referencia.id);
};

// 💡 addDoc genera el id solo, igual que Mongo con el _id.


// ---------------------------------------------------------------------
//  READ — getDocs, con orderBy y con where
// ---------------------------------------------------------------------

export const listar = async (soloPendientes) => {

    // ⭐ query() arma la consulta; getDocs() la ejecuta.
    //    where = WHERE, orderBy = ORDER BY. Mismo concepto que en SQL.
    const ventas = collection(dbFirebase, COLECCION);

    let consulta = query(ventas, orderBy("fecha", "desc"));

    if (soloPendientes) {
        consulta = query(ventas, where("entregada", "==", false));
    }

    const snapshot = await getDocs(consulta);

    // El snapshot NO es un array. Tiene .docs, que si lo es.
    return snapshot.docs.map(aObjeto);
};

// ⚠️ OJO CON ESTO, que es una diferencia real con Mongo:
//
//    La consulta filtrada NO lleva orderBy. Si le ponemos los dos sobre
//    campos distintos (where sobre `entregada` + orderBy sobre `fecha`),
//    Firestore corta con:
//
//        FirebaseError: The query requires an index.
//
//    Mongo no pide nada. Firestore necesita un INDICE COMPUESTO, que se
//    crea desde un link que trae el propio error y tarda un rato en
//    construirse. No es un bug: es como funciona.
//
//    Para esta clase lo esquivamos no ordenando el filtrado. Si alguna
//    vez lo necesitas de verdad, hace clic en el link del error.


// ---------------------------------------------------------------------
//  UPDATE — updateDoc
// ---------------------------------------------------------------------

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


// ---------------------------------------------------------------------
//  DELETE — deleteDoc
// ---------------------------------------------------------------------

export const eliminar = async (id) => {

    const venta = await buscar(id);

    if (!venta) return null;

    // ⚠️ deleteDoc borra y no se queja: si el id no existe, tampoco
    //    falla. Por eso preguntamos antes, para poder devolver un 404.
    await deleteDoc(doc(dbFirebase, COLECCION, id));

    return venta;
};
