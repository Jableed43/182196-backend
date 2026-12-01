const PROVEEDORES = ["local", "supabase", "firebase"];

const STORAGE = process.env.STORAGE || "local";

if (!PROVEEDORES.includes(STORAGE)) {
    throw new Error(`STORAGE="${STORAGE}" no existe. Tiene que ser uno de: ${PROVEEDORES.join(", ")}`);
}

const adaptador = await import(`./storage/${STORAGE}.js`);

export const subir = async (file) => {
    if(!file) return null
    return await adaptador.subir(file)
}

export const borrar = async (url) => {
    if(!url) return
    try{
        await adaptador.borrar(url)
    } catch (error) {
        console.warn(" No se pudo borrar la imagen ", error.code || error.message)
    }
}