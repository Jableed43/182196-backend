import * as categoriaService from "../services/categoria.service.js"

//GET
export const listar = async (req, res) => {
    const categorias = await categoriaService.listar()
    res.status(200).json(categorias)
}

//GET BY ID
export const obtenerPorId = async (req, res) => {
    const categoria = await categoriaService.obtenerPorId(req.params.id)

    if(!categoria){
        return res.status(404).json({error: "No existe esa categoria"})
    }

    res.status(200).json(categoria)
}

//POST
export const crear = async (req, res) => {
    const categoria = await categoriaService.crear(req.body)
    res.status(201).json(categoria)
}

//PUT/-PATCH-
export const actualizar = async (req, res) => {
    const categoria = await categoriaService.actualizar(req.params.id, req.body)

    if(!categoria){
        return res.status(404).json({error: "No existe esa categoria"})
    }

    res.status(200).json(categoria)
}

//DELETE
export const eliminar = async (req, res) => {
    const categoria = await categoriaService.eliminar(req.params.id)

    if(!categoria){
        return res.status(404).json({error: "No existe esa categoria"})
    }

    res.status(204).end()
}

// codigo 204 -> es una respuesta que va vacia, el .end() señala eso
// sino usarias .json()