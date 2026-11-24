import Categoria from "../models/categoria.js"

// Es validar los ID's antes de enviar la solicitud a la DB

//GET
export const listar = async () => {
    return await Categoria.find().sort({ nombre: 1 })
}

//GET BY ID
export const obtenerPorId = async (id) => {
    return await Categoria.findById(id)
}

//POST
export const crear = async (datos) => {
    return await Categoria.create(datos)
}

//PUT/PATCH
export const actualizar = async (id, datos) => {
    return await Categoria.findByIdAndUpdate(
        id,
        datos,
        { returnDocument: "after", runValidators: true }
    )
}

//DELETE
export const eliminar = async (id) => {
    return await Categoria.findByIdAndDelete(id)
}