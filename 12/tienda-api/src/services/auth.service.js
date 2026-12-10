import Usuario from "../models/usuario.js";
import { hashear, comparar } from "../utils/hash.js";
import { firmar, firmarRefresh, verificarRefresh } from "../utils/token.js";

export const darTokens = async (usuario) => {
  const refresh = firmarRefresh(usuario)

  // Esto es lo que hace posible el logout
  usuario.refreshTokens.push(refresh)
  await usuario.save()

  return {
    usuario: {
      id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol
    },
    accessToken: firmar(usuario),
    refreshToken: refresh
  }

}

// aca { nombre, email, password } es una destructuracion de req.body que nos mandan del controller
export const registrar = async ({ nombre, email, password }) => {
  const usuario = await Usuario.create({
    nombre,
    email,
    password: await hashear(password),
  });

  return await darTokens(usuario)
};

export const login = async ({ email, password }) => {
  const usuario = await Usuario.findOne({ email }).select("+password +refreshTokens");
  // .select("+password") esto deshace el select:false del modelo de usuario

  const coincide = usuario && (await comparar(password, usuario.password));

  if (!coincide) {
    const error = new Error("Email o contraseña incorrectos");
    error.name = "ReglaDeNegocio";
    error.status = 401;
    throw error;
  }

  return await darTokens(usuario)
};

export const refresh = async (refreshToken) => {

  const invalido = () => {
    const error = new Error("Refresh token invalido")
    error.name = "ReglaDeNegocio"
    error.status = 401
    return error
  }

  if(!refreshToken) throw invalido()

    let datos 
    try {
      datos = verificarRefresh(refreshToken)
    } catch {
      throw invalido()
    }

    const usuario = await Usuario.findById(datos.id).select("+refreshTokens")

    if(!usuario || !usuario.refreshTokens.includes(refreshToken)){
      throw invalido()
    }

    // rota el viejo token por uno nuevo
    usuario.refreshTokens = usuario.refreshTokens.filter((token) => token !== refreshToken)

    return await darTokens(usuario)

}

export const logout = async (refreshToken) => {
  if(!refreshToken) return

  let datos 
  try {
    datos = verificarRefresh(refreshToken)
  } catch (error) {
    return
  }

  // saca los que coincidan
  await Usuario.findByIdAndUpdate(datos.id, {
    $pull: {refreshTokens: refreshToken}
  })
}

export const logoutTodos = async (id) => {
    await Usuario.findByIdAndUpdate(id, { refreshTokens: [] });
};