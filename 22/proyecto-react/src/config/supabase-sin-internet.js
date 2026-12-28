// =====================================================================
//  supabase-sin-internet.js — PLAN B, por si se cae el wifi
// =====================================================================
//  NO ES CODIGO DE LA CLASE. No se escribe ni se explica en vivo.
//
//  Imita lo justo de @supabase/supabase-js para que la pantalla de
//  Tareas funcione sin internet: guarda las filas en localStorage y
//  avisa a las otras pestañas con BroadcastChannel, que es la API del
//  navegador para hablar entre pestañas del mismo sitio.
//
//  Alcanza para la demo que importa: dos pestañas abiertas, una
//  inserta, la otra se entera sola. Lo que NO imita es insertar desde
//  el panel de Supabase, que es la demo linda. Si hay internet, usá
//  Supabase de verdad.
//
//  Para activarlo: en supabase.js comenta el import de
//  "@supabase/supabase-js" y descomenta el de este archivo.
// =====================================================================

const LLAVE = "todos-sin-internet";
const canal = new BroadcastChannel(LLAVE);

const leer = () => JSON.parse(localStorage.getItem(LLAVE) || "[]");
const guardar = (filas) => localStorage.setItem(LLAVE, JSON.stringify(filas));

// Los callbacks que registro .on("postgres_changes", ...) en ESTA pestaña.
const oyentes = [];

// Lo que llega desde OTRA pestaña.
canal.onmessage = (mensaje) => oyentes.forEach((oyente) => oyente(mensaje.data));

const avisar = (eventType, fila) => {
    const payload = { eventType, new: fila, old: fila };
    canal.postMessage(payload);
    oyentes.forEach((oyente) => oyente(payload));
};

// Cadena tipo .select().order() / .eq().select().single()
const consulta = (ejecutar) => ({
    select: () => consulta(ejecutar),
    order: () => consulta(ejecutar),
    eq: (campo, valor) => consulta(() => ejecutar(campo, valor)),
    single: () =>
        consulta(async () => {
            const resultado = await ejecutar();
            return { data: resultado.data[0] ?? null, error: null };
        }),
    then: (ok, mal) => Promise.resolve().then(() => ejecutar()).then(ok, mal),
});

const from = () => ({
    select: () => consulta(async () => ({ data: leer(), error: null })),

    insert: (valores) =>
        consulta(async () => {
            const filas = leer();
            const fila = { id: Date.now(), completada: false, ...valores };
            guardar([...filas, fila]);
            avisar("INSERT", fila);
            return { data: [fila], error: null };
        }),

    update: (cambios) =>
        consulta(async (campo, valor) => {
            const filas = leer();
            const fila = { ...filas.find((f) => f[campo] === valor), ...cambios };
            guardar(filas.map((f) => (f[campo] === valor ? fila : f)));
            avisar("UPDATE", fila);
            return { data: [fila], error: null };
        }),
});

const channel = () => {
    const suscripcion = {
        on: (_evento, _filtro, callback) => {
            oyentes.push(callback);
            return suscripcion;
        },
        subscribe: () => suscripcion,
        unsubscribe: () => oyentes.splice(0, oyentes.length),
    };

    return suscripcion;
};

export const createClient = () => ({ from, channel, removeChannel: (c) => c.unsubscribe() });
