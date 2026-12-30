export const exigirRol = (...roles) => (req, res, next) => {
    if(!req.usuario){
        return res.status(401).json({ error: "Falta el token" })
    }

    if(!roles.includes(req.usuario.rol)){
        return res.status(403).json({ error: "No tenes permiso para esto" })
    }

    next()
}