// =====================================================================
//  storage/supabase.js - el adaptador de la nube
//
//  LAS MISMAS DOS FUNCIONES que local.js: subir(file) y borrar(url).
//  Ese es todo el truco.
//
//  Antes de usarlo:   npm install @supabase/supabase-js
// =====================================================================

import { createClient } from "@supabase/supabase-js";
import { nombreUnico } from "../nombre-unico.js";


const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// En Supabase, CARPETA_IMAGENES es el nombre del BUCKET.
const BUCKET = process.env.CARPETA_IMAGENES || "imagenes";

const bucket = () => supabase.storage.from(BUCKET);


export const subir = async (file) => {

    const nombre = nombreUnico(file.originalname);

    const { error } = await bucket().upload(nombre, file.buffer, {
        contentType: file.mimetype,
        upsert: false
    });

    if (error) throw error;          // VER LA NOTA DE ABAJO

    const { data } = bucket().getPublicUrl(nombre);

    return data.publicUrl;
};


export const borrar = async (url) => {

    const nombre = url.split(`/${BUCKET}/`).pop();

    if (!nombre || nombre === url) return;

    const { error } = await bucket().remove([nombre]);

    if (error) throw error;
};


// =====================================================================
//  LO MAS IMPORTANTE DE ESTE ARCHIVO
//
//  EL SDK DE SUPABASE NO LANZA EXCEPCIONES. Devuelve siempre
//  { data, error }.
//
//  Si no mirás el `error`, el codigo sigue como si todo hubiera salido
//  bien... y terminás guardando en la base LA URL DE UN ARCHIVO QUE NO
//  EXISTE. Registro creado, 201, y la imagen es un enlace roto.
//
//  Por eso el `if (error) throw error`.
//
//  (El SDK de Firebase, en cambio, SI lanza excepciones. Dos librerias
//  que hacen lo mismo con convenciones OPUESTAS. Esto se mira en la
//  documentacion, no se adivina.)
//
//  ---------------------------------------------------------------------
//  Los otros detalles
//
//  · file.buffer       son los bytes que dejo Multer en memoria. Es lo
//                      MISMO que le pasamos a fs.writeFile en el
//                      adaptador del disco.
//
//  · contentType       si no lo mandás, el navegador DESCARGA la
//                      imagen en vez de mostrarla.
//
//  · upsert: false     si ya existiera un archivo con ese nombre,
//                      falla en vez de pisarlo. Como el nombre es
//                      unico, que exista significaria que algo anda
//                      mal.
//
//  · remove([nombre])  espera un ARRAY, aunque borres uno solo.
//
//  ---------------------------------------------------------------------
//  LA CLAVE: va la SECRETA (sb_secret_...), no la publicable.
//
//  Supabase te da dos. La publicable es para el front y esta sujeta a
//  las politicas de seguridad (RLS): si la usás desde el back, la
//  subida falla con "new row violates row-level security policy".
//
//  La secreta es de servidor y se saltea esas politicas - que es lo
//  correcto aca, porque QUIEN PUEDE SUBIR UNA IMAGEN lo decide tu API,
//  no Supabase.
//
//  Y por eso mismo: esa clave NUNCA va al front ni al repositorio.
//  Va en el .env, y el .env va en el .gitignore.
//
//  ---------------------------------------------------------------------
//  LOS DOS PASOS EN EL PANEL DE SUPABASE
//
//  1. Storage -> New bucket -> nombre: el que pongas en
//     CARPETA_IMAGENES -> marcá "Public bucket".
//
//     Si el bucket NO es publico, la URL que devuelve getPublicUrl
//     existe pero da error al abrirla.
//
//  2. Project Settings -> API keys -> copiá la secreta a SUPABASE_KEY,
//     y la URL del proyecto a SUPABASE_URL.
// =====================================================================
