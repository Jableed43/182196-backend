// =====================================================================
//  auth.service.js — CON REFRESH Y LOGOUT
//
//  Reemplaza tu src/services/auth.service.js. Lo nuevo es:
//  `refrescar`, `logout`, y que login y registro devuelvan DOS tokens.
// =====================================================================

import Usuario from "../models/usuario.js";
import { hashear, comparar } from "../utils/hash.js";
import { firmar, firmarRefresh, verificarRefresh } from "../utils/token.js";


// ⭐ Un helper, porque esto se repite en registrar, login y refrescar.
const darTokens = async (usuario) => {

    const refresh = firmarRefresh(usuario);

    // ⭐⭐ LA LINEA QUE HACE POSIBLE EL LOGOUT: guardamos el refresh.
    usuario.refreshTokens.push(refresh);
    await usuario.save();

    return {
        usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
        accessToken: firmar(usuario),
        refreshToken: refresh
    };
};


export const registrar = async ({ nombre, email, password }) => {

    const usuario = await Usuario.create({
        nombre,
        email,
        password: await hashear(password)
    });

    return await darTokens(usuario);
};


export const login = async ({ email, password }) => {

    const usuario = await Usuario.findOne({ email }).select("+password +refreshTokens");

    const coincide = usuario && await comparar(password, usuario.password);

    if (!coincide) {
        const error = new Error("Email o contrasena incorrectos");
        error.name = "ReglaDeNegocio";
        error.status = 401;
        throw error;
    }

    return await darTokens(usuario);
};


export const refrescar = async (refreshToken) => {

    const invalido = () => {
        const error = new Error("Refresh token invalido");
        error.name = "ReglaDeNegocio";
        error.status = 401;
        return error;
    };

    if (!refreshToken) throw invalido();

    let datos;
    try {
        datos = verificarRefresh(refreshToken);      // ⭐ 1. la firma cierra?
    } catch {
        throw invalido();
    }

    const usuario = await Usuario.findById(datos.id).select("+refreshTokens");

    // ⭐⭐ 2. Y ADEMAS: ¿sigue en la lista? Esto es lo que permite revocar.
    if (!usuario || !usuario.refreshTokens.includes(refreshToken)) {
        throw invalido();
    }

    // ⭐ 3. Rotacion: el viejo se va, se entrega uno nuevo.
    usuario.refreshTokens = usuario.refreshTokens.filter((t) => t !== refreshToken);

    return await darTokens(usuario);
};


export const logout = async (refreshToken) => {

    if (!refreshToken) return;

    let datos;
    try {
        datos = verificarRefresh(refreshToken);
    } catch {
        return;                 // ⭐ un logout con un token roto no es un error
    }

    await Usuario.findByIdAndUpdate(datos.id, {
        $pull: { refreshTokens: refreshToken }
    });
};


export const logoutTodos = async (id) => {
    await Usuario.findByIdAndUpdate(id, { refreshTokens: [] });
};


// =====================================================================
//  ⭐⭐⭐ POR QUE EL LOGOUT CON JWT NO ES TRIVIAL
//
//  Esta es LA idea de la clase. Pensalo:
//
//  Un JWT es valido porque su FIRMA cierra. El servidor no guarda nada:
//  verifica la matematica y listo. Entonces, cuando el usuario toca
//  "cerrar sesion"... ¿que hace el servidor?
//
//  **Nada. No puede hacer nada.** El token sigue siendo valido hasta
//  que vence. Podes borrarlo del navegador, pero si alguien ya lo tenia
//  copiado, sigue entrando.
//
//  🗣️ Decilo asi: "un JWT es como una entrada de cine con fecha. Una
//     vez impresa, el cine no puede anularla: solo puede esperar que
//     pase la funcion."
//
//  ---------------------------------------------------------------------
//  ⭐ ENTONCES, ¿COMO HACEMOS LOGOUT? GUARDANDO LOS DE REFRESCO
//
//  El truco es mixto, y es lo que hace la mayoria de las apps:
//
//    · el de ACCESO sigue sin guardarse. Dura 15 minutos y se acepta
//      solo por la firma. Rapido, sin consultar la base.
//
//    · el de REFRESCO **si** se guarda, en `usuario.refreshTokens`.
//      Y por lo tanto se puede BORRAR.
//
//  Logout = sacarlo de la lista. El de acceso que el usuario tenga
//  sigue andando como maximo 15 minutos, y despues no puede renovar.
//
//  ⚠️ O sea: **el logout no es instantaneo**. Hay una ventana igual a
//     lo que dure el token de acceso. Por eso dura poco.
//
//  💡 Y de paso aparece gratis algo que todas las apps tienen:
//     `logoutTodos` = "cerrar sesion en todos los dispositivos".
//
//  ---------------------------------------------------------------------
//  ⭐⭐ LA ROTACION, Y POR QUE NO ES UN DETALLE
//
//      usuario.refreshTokens = usuario.refreshTokens.filter(t => t !== refreshToken);
//
//  Cada refresco INVALIDA el token usado y entrega otro. Un refresh
//  token sirve **una sola vez**.
//
//  Para que: si te roban uno y el ladron lo usa, cuando el usuario real
//  intente refrescar su token ya no esta en la lista -> 401 -> se tiene
//  que loguear de nuevo, y al loguearse te das cuenta de que algo paso.
//  Sin rotacion, los dos conviven 7 dias y nadie se entera.
//
//  ---------------------------------------------------------------------
//  ⚠️ LO QUE ESTA SIMPLIFICADO A PROPOSITO
//
//  1. Guardamos el token TAL CUAL. Lo correcto es guardar su hash: si
//     te filtran la base, los refresh tokens son usables. Es
//     exactamente el mismo razonamiento que el de las contrasenas.
//
//  2. El array crece: un login por dispositivo, y los vencidos quedan.
//     En produccion se limpian, o se usa una coleccion `sesiones` con
//     un indice TTL que los borra solo.
//
//  🗣️ Decilo en voz alta. Que sepan que la version de clase es la
//     version simple es parte de aprender.
// =====================================================================
