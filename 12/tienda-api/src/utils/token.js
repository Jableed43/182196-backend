import jwt from "jsonwebtoken"

const SECRETO = process.env.JWT_SECRET;
const DURACION = process.env.JWT_EXPIRES || "2h";

if(!SECRETO){
    throw new Error("Falta JWT_SECRET en el .env")
}

export const firmar = (usuario) => jwt.sign(
    { id: usuario._id, email: usuario.email, rol: usuario.rol },
    SECRETO,
    { expiresIn: DURACION }
)

export const verificar = (token) => jwt.verify(token, SECRETO)