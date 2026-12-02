// =====================================================================
//  src/services/producto.service.js
//
//  Misma regla: acá NO existe HTTP.
//
//  Este service tiene dos cosas que el de categoría no tiene, y son
//  justamente las que explican por qué esta capa existe:
//     1. una regla de negocio (la categoría tiene que existir)
//     2. un filtro armado a partir de lo que pidió el cliente
// =====================================================================

import Producto from "../models/producto.js";
import Categoria from "../models/categoria.js";
import * as imagenService from "./imagen.service.js"


// ---------------------------------------------------------------------
//  ⭐ La regla de negocio: la integridad referencial, a mano
// ---------------------------------------------------------------------
//  No se exporta: es de uso interno de este archivo.

const verificarCategoria = async (categoriaId) => {

    if (!categoriaId) return;                  // la categoría es opcional

    const existe = await Categoria.exists({ _id: categoriaId });

    if (!existe) {
        const error = new Error(`No existe ninguna categoría con el id ${categoriaId}`)
        error.name = "ReglaDeNegocio";
        throw error;
    }
};

// ⭐ Mongo NO hace esto solo. `ref` es una anotación para populate, no
//    una FOREIGN KEY: te deja guardar un _id que no existe y después
//    populate devuelve null.
//
//    En MySQL era un ERROR 1452 y lo hacía la base. Acá lo hacemos
//    nosotros, en el service — porque es una regla del negocio y mira
//    DOS colecciones.
//
// 💡 exists() es más barato que findById(): no trae el documento, solo
//    pregunta si hay alguno.


// ---------------------------------------------------------------------
//  Listar, con filtros opcionales
// ---------------------------------------------------------------------

export const listar = async ({ categoria } = {}) => {

    const filtro = {};

    if (categoria) filtro.categoria = categoria;

    return await Producto
        .find(filtro)
        .populate("categoria", "nombre")
        .sort({ nombre: 1 });
};

// ⭐ ACÁ SE VE PARA QUÉ SIRVE ESTA CAPA.
//
//    El controller le pasa `req.query` entero y el service se queda
//    SOLO con lo que entiende. Qué filtros existen es una decisión del
//    negocio, no de HTTP: por eso se decide acá y no en el controller.
//
//    Y el filtro arranca vacío: `{}` trae todo. Si no vino `categoria`,
//    la consulta es la de siempre.


// ---------------------------------------------------------------------
//  Uno solo
// ---------------------------------------------------------------------

export const obtenerPorId = async (id) => {
    return await Producto.findById(id).populate("categoria", "nombre");
};


// ---------------------------------------------------------------------
//  Los que se quedaron sin stock
// ---------------------------------------------------------------------

export const sinStock = async () => {
    return await Producto.find({ stock: 0 }).populate("categoria", "nombre");
};
// 🗣️ Esta es la que necesita una RUTA FIJA (/sin-stock), y por eso
//    tiene que ir declarada antes que /:id. Ver el router.


// ---------------------------------------------------------------------
//  Crear, actualizar, eliminar
// ---------------------------------------------------------------------

export const crear = async (datos, archivo) => {
    await verificarCategoria(datos.categoria);     // la regla, ANTES de guardar

    const imagen = await imagenService.subir(archivo)

    try {
        const producto = await Producto.create({...datos, imagen});
        return await producto.populate("categoria", "nombre");
        
    } catch (error) {
        await imagenService.borrar(imagen)
        throw error;
    }

};
// 💡 El populate al final es para devolver el producto con la categoría
//    resuelta y no un _id pelado. Un documento ya cargado se puede
//    poblar directo, sin volver a buscarlo.


export const actualizar = async (id, datos, archivo) => {
    await verificarCategoria(datos.categoria);

    if(archivo){
        const anterior = await Producto.findById(id)

        if(!anterior) return null; // no existe el archivo

        datos.imagen = await imagenService.subir(archivo)

        await imagenService.borrar(anterior.imagen)
    }

    return await Producto
        .findByIdAndUpdate(id, datos, { returnDocument: "after", runValidators: true })
        .populate("categoria", "nombre");
};


export const eliminar = async (id) => {

    // ⬇️ PASO 1 (ver PASOS.md) — el producto se va, la imagen se queda.
    //    Probado: DELETE devuelve 204 y el archivo sigue en el bucket.
    //    Es el unico lugar donde quedan huerfanos.

    // se borra de la base de datos
    const producto = await Producto.findByIdAndDelete(id);
    //imagenService borra el producto desde local o supabase
    if(producto) await imagenService.borrar(producto.imagen)
    return producto

};

// 🗣️ La misma regla aparece en crear y en actualizar. Está escrita UNA
//    vez, en verificarCategoria(), y se llama dos veces. Ese es el otro
//    motivo por el que existe esta capa: si viviera en los controllers,
//    estaría copiada y pegada.
