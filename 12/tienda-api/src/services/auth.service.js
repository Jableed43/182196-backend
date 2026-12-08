import Usuario from "../models/usuario.js";
import { hashear, comparar } from "../utils/hash.js";
import { firmar } from "../utils/token.js";

// aca { nombre, email, password } es una destructuracion de req.body que nos mandan del controller
export const registrar = async ({ nombre, email, password }) => {
  const usuario = await Usuario.create({
    nombre,
    email,
    password: await hashear(password),
  });

  return {
      usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email },
      token: firmar(usuario)
  };
};

export const login = async ({ email, password }) => {
  const usuario = await Usuario.findOne({ email }).select("+password");
  // .select("+password") esto deshace el select:false del modelo de usuario

  const coincide = usuario && (await comparar(password, usuario.password));

  if (!coincide) {
    const error = new Error("Email o contraseña incorrectos");
    error.name = "ReglaDeNegocio";
    error.status = 401;
    throw error;
  }

  return {
    usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email },
    token: firmar(usuario)
  };
};
