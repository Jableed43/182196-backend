import { verificar } from "../utils/token.js";

export const proteger = (req, res, next) => {
    const header = req.headers.authorization;
    console.log({header})

    if(!header?.startsWith("Bearer ")){
        return res.status(401).json({error: "Falta el token"})
    }

    const token = header.split(" ")[1]

    try {
        // req.usuario lo estamos DEFINIENDO no existe como tal
        // basicamente el split separa la palabra bearer del resto del token y obtengo dicho token
        req.usuario = verificar(token)
        console.log(req.usuario)
        next()
    } catch (error) {
        
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Tu sesion vencio, volvé a iniciar sesion" });
        }

        return res.status(401).json({ error: "Token invalido" });
    }
}

// TODO - faltan los roles