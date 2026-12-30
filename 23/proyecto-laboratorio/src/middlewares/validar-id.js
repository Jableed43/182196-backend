import mongoose from 'mongoose'

export const validarId = (req, res, next) => {
    // const id = req.params.id
    const {id} = req.params

    if(!mongoose.isValidObjectId(id)){
        return res.status(400).json({
            error: `El id: ${id} no tiene formato de objectId`
        })
    }
    next()
}