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

export const refresh = async (req, res, next) => {
    try {
        res.json(await authService.refresh(req.body.refreshToken))
    } catch (error) {
        next(error)
    }
}

export const logout = async (req, res, next) => {
    try {
        await authService.logout(req.body.refreshToken)
        res.status(204).end()
    } catch (error) {
        next(error)
    }
}

export const logoutTodos = async (req, res, next) => {
    try {
        await authService.logoutTodos(req.usuario.id)
        res.status(204).end()
    } catch (error) {
        next(error)
    }
}

// ⭐ CLASE 19 — los dos controllers son iguales a todos los demas:
//    llaman al service y devuelven lo que trae. Nada nuevo.

export const pedirReset = async (req, res, next) => {
    try {
        res.json(await authService.pedirReset(req.body))
    } catch (error) {
        next(error)
    }
}

export const resetearPassword = async (req, res, next) => {
    try {
        res.json(await authService.resetearPassword(req.body))
    } catch (error) {
        next(error)
    }
}
