import crypto from "node:crypto";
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
// =====================================================================
//  CLASE 19 — OLVIDE MI CONTRASEÑA
// =====================================================================

const MENSAJE_GENERICO = "Si ese email existe, te mandamos un link para cambiarla.";

export const pedirReset = async ({ email }) => {
  const usuario = await Usuario.findOne({ email });

  // ⭐ Si el email no existe NO pasa nada... y la respuesta es la misma.
  //    Es el mismo criterio del login: si contestaramos distinto, este
  //    formulario serviria para averiguar quien esta registrado.
  if (usuario) {
    // 32 bytes al azar, escritos en hexadecimal: 64 caracteres.
    // No es un JWT: no lleva datos adentro, es solo un numero irrepetible.
    const token = crypto.randomBytes(32).toString("hex");

    usuario.resetToken = token;
    usuario.resetTokenExpira = Date.now() + 15 * 60 * 1000; // 15 minutos
    await usuario.save();

    // La URL del FRONT, no la del back: el link lo abre el navegador.
    const front = process.env.FRONTEND_URL || "http://localhost:5173";
    const link = `${front}/reset-password?token=${token}`;

    // ⚠️ En produccion esto va por email (nodemailer y una cuenta de
    //    envio). Hoy va a la consola del servidor: el link es el mismo,
    //    y asi la clase funciona sin internet y sin configurar nada.
    console.log("\n🔑 Link para cambiar la contraseña:\n  " + link + "\n");
  }

  return { mensaje: MENSAJE_GENERICO };
};

export const resetearPassword = async ({ token, password }) => {
  // ⭐ Las DOS condiciones en la misma busqueda: que el token sea ese, y
  //    que todavia no haya vencido. $gt es el mismo operador de Mongo de
  //    la clase 8: "mayor que". Si cualquiera de las dos falla, no hay
  //    usuario, y no hace falta preguntar cual de las dos fue.
  const usuario = await Usuario.findOne({
    resetToken: token,
    resetTokenExpira: { $gt: Date.now() },
  }).select("+resetToken +resetTokenExpira");

  if (!usuario) {
    const error = new Error("El link no sirve o ya vencio. Pedi uno nuevo.");
    error.name = "ReglaDeNegocio";
    error.status = 400;
    throw error;
  }

  usuario.password = await hashear(password);

  // ⭐ El token se usa UNA sola vez: apenas sirvio, se borra.
  usuario.resetToken = undefined;
  usuario.resetTokenExpira = undefined;
  await usuario.save();

  return { mensaje: "Listo. Ya podes entrar con la contraseña nueva." };
};
