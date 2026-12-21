// =====================================================================
//  src/services/producto.service.js
// =====================================================================
//  Casi igual al de categoria. La diferencia son las DOS cosas que
//  justifican que esta capa exista:
//     1. una regla de negocio (la categoria tiene que existir)
//     2. el populate, para no devolver un _id pelado
// =====================================================================

import Producto from "../models/producto.js";
import Categoria from "../models/categoria.js";


// ---------------------------------------------------------------------
//  ⭐ La regla de negocio: la integridad referencial, a mano
// ---------------------------------------------------------------------
//  No se exporta: es de uso interno de este archivo.

const verificarCategoria = async (categoriaId) => {

    if (!categoriaId) return;                  // la categoria es opcional

    const existe = await Categoria.exists({ _id: categoriaId });

    if (!existe) {
        const error = new Error(`No existe ninguna categoria con el id ${categoriaId}`);
        error.name = "ReglaDeNegocio";
        throw error;
    }
};

// 💡 exists() es mas barato que findById(): no trae el documento, solo
//    pregunta si hay alguno.


export const listar = async () => {
    return await Producto
        .find()
        .populate("categoria", "nombre")   // ⭐ cambia el _id por { _id, nombre }
        .sort({ nombre: 1 });
};

export const obtenerPorId = async (id) => {
    return await Producto.findById(id).populate("categoria", "nombre");
};

export const crear = async (datos) => {
    await verificarCategoria(datos.categoria);

    const producto = await Producto.create(datos);

    // Lo volvemos a buscar para devolverlo con la categoria adentro: el
    // front la necesita para mostrar el nombre sin pedir nada mas.
    return await Producto.findById(producto._id).populate("categoria", "nombre");
};

export const actualizar = async (id, datos) => {
    await verificarCategoria(datos.categoria);

    return await Producto.findByIdAndUpdate(id, datos, {
        new: true,
        runValidators: true,
    }).populate("categoria", "nombre");
};

export const eliminar = async (id) => {
    return await Producto.findByIdAndDelete(id);
};
