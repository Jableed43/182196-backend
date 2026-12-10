// =====================================================================
//  token.js — AHORA SON DOS TOKENS
//
//  Reemplaza tu src/utils/token.js por este. Es el mismo archivo con
//  dos funciones mas: el token de ACCESO ahora dura poco, y hay uno de
//  REFRESCO que dura mucho.
// =====================================================================

import jwt from "jsonwebtoken";


const SECRETO = process.env.JWT_SECRET;
const SECRETO_REFRESH = process.env.JWT_REFRESH_SECRET;

const DURACION = process.env.JWT_EXPIRES || "15m";            // ⭐ corto
const DURACION_REFRESH = process.env.JWT_REFRESH_EXPIRES || "7d";  // ⭐ largo

if (!SECRETO) throw new Error("Falta JWT_SECRET en el .env");
if (!SECRETO_REFRESH) throw new Error("Falta JWT_REFRESH_SECRET en el .env");


export const firmar = (usuario) => jwt.sign(
    { id: usuario._id, email: usuario.email, rol: usuario.rol },
    SECRETO,
    { expiresIn: DURACION }
);


// ⭐ El de refresco lleva el id y un identificador unico.
//
//  ⚠️⚠️ EL `jti` NO ES DECORACION. Sin el, la rotacion NO FUNCIONA.
//
//  Un JWT es DETERMINISTA: mismo payload + mismo secreto + mismo
//  segundo = el MISMO token, byte por byte. Si el payload es solo
//  `{ id }`, dos refrescos en el mismo segundo generan tokens
//  identicos... y entonces `refrescar` saca uno de la lista y vuelve a
//  guardar exactamente el mismo. El token usado sigue sirviendo.
//
//  Verificado: sin `jti`, reusar un refresh token devuelve 200.
//  Con `jti`, devuelve 401 como corresponde.
//
//  `jti` ("JWT ID") es un campo estandar justamente para esto.
export const firmarRefresh = (usuario) => jwt.sign(
    { id: usuario._id, jti: crypto.randomUUID() },
    SECRETO_REFRESH,
    { expiresIn: DURACION_REFRESH }
);


export const verificar = (token) => jwt.verify(token, SECRETO);

export const verificarRefresh = (token) => jwt.verify(token, SECRETO_REFRESH);


// =====================================================================
//  ⭐⭐ POR QUE DOS TOKENS: EL PROBLEMA QUE RESUELVE
//
//  Con UN solo token tenes que elegir entre dos males:
//
//    · dura mucho (24h) -> comodo, pero si lo roban lo tienen 24h y no
//                          hay forma de invalidarlo
//    · dura poco (15m)  -> seguro, pero el usuario se desloguea solo
//                          cada 15 minutos. Inusable.
//
//  La salida es tener DOS, con trabajos distintos:
//
//      ACCESO    15m    viaja en CADA pedido, en el header
//      REFRESCO  7d     viaja SOLO para pedir un acceso nuevo
//
//  🗣️ La analogia que funciona: el de acceso es la pulsera del boliche
//     y el de refresco es tu DNI. La pulsera la mostras todo el tiempo
//     y si la perdes no es gravisimo. El DNI lo mostras una vez en la
//     puerta y lo guardas.
//
//  ⚠️ Y lo importante: si roban el de acceso, sirve 15 minutos. Es la
//     primera vez en todo el curso que podemos LIMITAR el dano de un
//     token robado.
//
//  ---------------------------------------------------------------------
//  ⭐ POR QUE DOS SECRETOS DISTINTOS
//
//  Si usaras el mismo, un token de acceso serviria como refresco y al
//  reves: `verify` solo mira la firma, no para que fue hecho. Con
//  secretos distintos, un acceso presentado en /refresh falla con
//  "invalid signature".
//
//  💡 Generalos aparte, los dos:
//
//      node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
//
//  ---------------------------------------------------------------------
//  ⭐ POR QUE EL REFRESCO LLEVA SOLO EL `id`
//
//  Dos razones:
//
//  1. Vive 7 dias. En 7 dias el email o el rol pueden cambiar; si los
//     llevara adentro, estaria repartiendo datos viejos.
//
//  2. ⭐ Y ahi esta la gracia: al refrescar, el servidor va a la base,
//     lee el rol ACTUAL y firma el acceso nuevo con ese. Entonces un
//     cambio de rol tarda como maximo 15 minutos en aplicarse, en vez
//     de 7 dias.
//
//  🗣️ Eso resuelve el problema que dejamos abierto la clase pasada:
//     "le cambie el rol y su token viejo sigue diciendo el anterior".
// =====================================================================
