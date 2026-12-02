// =====================================================================
//  imagen.service.js - EL QUE ELIGE DONDE GUARDAR
//
//  ESTE ARCHIVO ES LA IDEA CENTRAL DEL KIT.
//
//                       tu service (productos, libros, lo que sea)
//                              |
//                     "guardá esto y dame la URL"
//                              |
//                      imagen.service.js      <- el unico que sabe QUIEN guarda
//                     /                 \
//            storage/local          storage/supabase
//              (el disco)               (la nube)
//
//  Los adaptadores tienen LA MISMA FORMA: subir(file) y borrar(url).
//  Son dos cajas distintas que entran en el mismo agujero. Tu service
//  pide "guardá esto" y NUNCA SE ENTERA de quien lo guardo.
//
//  Cambiar de proveedor = cambiar UNA LINEA del .env.
// =====================================================================

const PROVEEDORES = ["local", "supabase"];

const STORAGE = process.env.STORAGE || "local";

if (!PROVEEDORES.includes(STORAGE)) {
    // Mejor reventar al arrancar que descubrirlo en la primera subida.
    throw new Error(
        `STORAGE="${STORAGE}" no existe. Tiene que ser uno de: ${PROVEEDORES.join(", ")}`
    );
}

// import() CON PARENTESIS: carga el archivo en tiempo de ejecucion, y
// SOLO el elegido. Ver la nota de abajo.
const adaptador = await import(`./storage/${STORAGE}.js`);

console.log(`Storage: ${STORAGE}`);


// ---------------------------------------------------------------------
//  Subir
// ---------------------------------------------------------------------

export const subir = async (file) => {

    if (!file) return null;          // la imagen es opcional: sin archivo, no hay URL

    return await adaptador.subir(file);
};


// ---------------------------------------------------------------------
//  Borrar
// ---------------------------------------------------------------------

export const borrar = async (url) => {

    if (!url) return;

    try {
        await adaptador.borrar(url);
    } catch (error) {
        // ESTE catch NO RELANZA, A PROPOSITO. Ver la nota de abajo.
        console.warn("No se pudo borrar la imagen:", error.code || error.message);
    }
};


// =====================================================================
//  POR QUE EL import() CON PARENTESIS Y NO UN import NORMAL ARRIBA
//
//  Porque un `import` normal carga LOS DOS archivos. Y cargar
//  storage/supabase.js ejecuta createClient(), que pide SUPABASE_URL y
//  SUPABASE_KEY.
//
//  Resultado: tu proyecto no arrancaria sin las credenciales de TODOS
//  los proveedores, aunque uses uno solo. Con import() se carga nada
//  mas el elegido.
//
//  Y se puede poner un `await` arriba de un modulo (top-level await)
//  porque esto es ESM: tu package.json tiene que tener
//  "type": "module".
//
//  ---------------------------------------------------------------------
//  POR QUE borrar() SE TRAGA EL ERROR Y subir() NO
//
//  Son dos decisiones distintas:
//
//  · si NO SE PUDO SUBIR la imagen, el error sigue viaje. No queremos
//    un registro con una imagen que no existe;
//
//  · si NO SE PUDO BORRAR una imagen vieja, el registro igual se
//    guardo bien. Que falle la limpieza no puede romperle la operacion
//    al usuario. Queda un archivo de mas y se avisa en el log.
//
//  "Un archivo huerfano es molesto. Un registro que no se puede borrar
//   es un bug. Elegimos el problema chico."
//
//  ---------------------------------------------------------------------
//  Y FIJATE DE QUIEN ES ESTE SERVICE
//
//  De NADIE. No es "el service de un recurso": recibe un archivo y
//  devuelve una URL. Sirve igual para la foto de un producto, de un
//  libro o de un usuario.
//
//  Los services que venias escribiendo eran de un RECURSO. Este es el
//  service de una CAPACIDAD. Por eso se puede copiar entre proyectos
//  sin cambiarle nada.
// =====================================================================
