// =====================================================================
//  hash.js — GUARDAR CONTRASENAS SIN GUARDARLAS
//
//  Copialo a src/utils/hash.js (o src/services/, donde te quede comodo).
//
//  Antes:  npm install bcrypt
// =====================================================================

import bcrypt from "bcrypt";


const ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 10;


export const hashear = async (password) => {
    return await bcrypt.hash(password, ROUNDS);
};


export const comparar = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};


// =====================================================================
//  ⭐ QUE ES UN HASH Y POR QUE NO SE PUEDE "DESHASHEAR"
//
//      "secreta123"  ->  "$2b$10$N9qo8uLOickgx2ZMRZoMye..."
//
//  Es una funcion de UNA SOLA DIRECCION. Podes ir de la contrasena al
//  hash, nunca al reves. Entonces, ¿como se verifica un login si no se
//  puede recuperar la original?
//
//  NO SE COMPARA EL TEXTO: se vuelve a hashear lo que escribio el
//  usuario y se comparan los dos hashes. Eso hace `bcrypt.compare`.
//
//  🗣️ Por eso ninguna app seria puede "recordarte" tu contrasena. Solo
//     puede dejarte poner una nueva. Si una web te manda tu contrasena
//     por mail, la tiene en texto plano y es una bomba.
//
//  ---------------------------------------------------------------------
//  ⭐⭐ EL MISMO PASSWORD DA HASHES DISTINTOS CADA VEZ
//
//  Hasheá "secreta123" dos veces y te da dos resultados diferentes.
//  Probado: distintos, y los dos verifican bien.
//
//  Es por el SALT: bcrypt le agrega texto al azar antes de hashear, y
//  despues lo guarda ADENTRO del hash. Mirá como se lee:
//
//      $2b$10$N9qo8uLOickgx2ZMRZoMye...
//       │   │  └─ salt (22 chars) + hash
//       │   └─ rounds (10)
//       └─ version del algoritmo
//
//  Por eso `compare` no necesita que le pases el salt: lo saca del hash.
//
//  ⚠️ Y por eso NUNCA compares hashes con `===`. Dos hashes del mismo
//     password no son iguales. Siempre `bcrypt.compare`.
//
//  ---------------------------------------------------------------------
//  ⭐ LOS ROUNDS: QUE BCRYPT SEA LENTO ES LA GRACIA
//
//  `10` significa 2^10 iteraciones. Cada +1 DUPLICA el tiempo.
//
//  Medido en esta maquina: 10 rounds = ~42 ms. Suena mucho para un
//  login, y es a proposito: si hashear una vez tarda 42 ms, probar un
//  millon de contrasenas tarda 12 horas en vez de un segundo.
//
//  💡 10 esta bien para todo lo que van a hacer. 12 si el dato es
//     sensible. Mas que eso y el login se siente pesado.
//
//  ---------------------------------------------------------------------
//  ⚠️ SI `npm install bcrypt` FALLA
//
//  bcrypt trae un binario compilado. En esta maquina (Windows + Node 24)
//  instala sin problema, pero en otras puede pedir herramientas de
//  compilacion de C++.
//
//  El reemplazo es `bcryptjs`: misma API (`hash`, `compare`), todo en
//  JavaScript, mas lento. Cambias el import y nada mas:
//
//      npm install bcryptjs
//      import bcrypt from "bcryptjs";
// =====================================================================
