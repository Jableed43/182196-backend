import Producto from "../models/producto.js"
import Categoria from "../models/categoria.js"

const verificarCategoria = async (categoriaId) => {

    if (!categoriaId) return;                  // la categoria es opcional

    const existe = await Categoria.exists({ _id: categoriaId });

    if (!existe) {
        const error = new Error(`No existe ninguna categoria con el id ${categoriaId}`);
        error.name = "ReglaDeNegocio";
        throw error;
    }
};

export const listar = async () => {
    return await Producto.find().populate("categoria", "nombre").sort({ nombre: 1 })
}

export const obtenerPorId = async (id) => {
    return await Producto.findById(id).populate("categoria", "nombre")
}

export const crear = async (datos) => {
    await verificarCategoria(datos.categoria)

    const producto = await Producto.create(datos)

    // return producto
    return obtenerPorId(producto._id)
}

export const actualizar = async (id, datos) => {
    await verificarCategoria(datos.categoria)

    return await Producto.findByIdAndUpdate(id, datos, {
        new: true,
        runValidators: true
    }).populate("categoria", "nombre")
}

export const eliminar = async (id) => {
    return await Producto.findByIdAndDelete(id)
}