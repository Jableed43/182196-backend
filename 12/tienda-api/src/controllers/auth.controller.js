import * as authService from "../services/auth.service.js"

export const registrar = async (req, res, next) => {
    try {
        const respuesta = await authService.registrar(req.body)

        res.status(201).json(respuesta)

    } catch (error) {
        next(error)
    }
}

export const login = async (req, res, next) => {
    try {
        res.status(200).json(await authService.login(req.body))

    } catch (error) {
        next(error)
    }
}

export const perfil = async (req, res) => {
    res.json({ usuario: req.usuario });
};