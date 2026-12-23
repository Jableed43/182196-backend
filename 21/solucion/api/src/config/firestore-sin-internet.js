// =====================================================================
//  src/config/firestore-sin-internet.js — PLAN B, no es parte del tema
// =====================================================================
//  ⚠️ ESTE ARCHIVO NO ES FIRESTORE Y NO SE EXPLICA EN CLASE.
//
//  Exporta funciones con los mismos nombres y la misma forma de llamada
//  que `firebase/firestore`, pero guardando todo en memoria. Sirve para
//  una sola cosa: que si se cae el wifi (o las credenciales no andan) la
//  clase pueda seguir, cambiando UNA linea en compra.service.js.
//
//  Lo que se pierde al usarlo: nada del codigo de la clase. El service,
//  el controller y las rutas son identicos. Lo que no vas a poder
//  mostrar es la consola de Firebase con los documentos apareciendo, y
//  los datos se borran al reiniciar el servidor.
//
//  Si el wifi anda: no toques nada, este archivo no se importa.
// =====================================================================

const colecciones = new Map();

const traer = (nombre) => {
    if (!colecciones.has(nombre)) colecciones.set(nombre, new Map());
    return colecciones.get(nombre);
};

let proximoId = 1;


// --- las referencias: objetos planos que solo dicen a donde apuntan ---

export const collection = (db, nombre) => ({ coleccion: nombre });

export const doc = (db, nombre, id) => ({ coleccion: nombre, id });


// --- armado de consultas ---

export const where = (campo, operador, valor) => ({ tipo: "where", campo, operador, valor });

export const orderBy = (campo, direccion = "asc") => ({ tipo: "orderBy", campo, direccion });

export const query = (referencia, ...filtros) => ({ referencia, filtros });


// --- el Timestamp ---

export const Timestamp = {
    now: () => {
        const fecha = new Date();
        return { toDate: () => fecha };
    },
};


// --- escritura ---

export const addDoc = async (referencia, datos) => {
    const id = `local-${proximoId++}`;
    traer(referencia.coleccion).set(id, { ...datos });
    return { id };
};

export const updateDoc = async (referencia, cambios) => {
    const documentos = traer(referencia.coleccion);
    const actual = documentos.get(referencia.id);
    if (actual) documentos.set(referencia.id, { ...actual, ...cambios });
};

export const deleteDoc = async (referencia) => {
    traer(referencia.coleccion).delete(referencia.id);
};


// --- lectura ---

const comparar = (valor, operador, esperado) => {
    if (operador === "==") return valor === esperado;
    if (operador === "!=") return valor !== esperado;
    if (operador === ">") return valor > esperado;
    if (operador === ">=") return valor >= esperado;
    if (operador === "<") return valor < esperado;
    if (operador === "<=") return valor <= esperado;
    throw new Error(`Operador no soportado en el plan B: ${operador}`);
};

export const getDoc = async (referencia) => {
    const datos = traer(referencia.coleccion).get(referencia.id);

    return {
        id: referencia.id,
        exists: () => Boolean(datos),
        data: () => datos,
    };
};

export const getDocs = async (consulta) => {
    // Acepta tanto getDocs(query(...)) como getDocs(collection(...)).
    const referencia = consulta.referencia || consulta;
    const filtros = consulta.filtros || [];

    let documentos = [...traer(referencia.coleccion).entries()]
        .map(([id, datos]) => ({ id, datos }));

    for (const filtro of filtros.filter((f) => f.tipo === "where")) {
        documentos = documentos.filter((d) => comparar(d.datos[filtro.campo], filtro.operador, filtro.valor));
    }

    for (const filtro of filtros.filter((f) => f.tipo === "orderBy")) {
        documentos.sort((a, b) => {
            let valorA = a.datos[filtro.campo];
            let valorB = b.datos[filtro.campo];

            // Los Timestamp se comparan por su fecha, no como objetos.
            if (valorA && typeof valorA.toDate === "function") valorA = valorA.toDate();
            if (valorB && typeof valorB.toDate === "function") valorB = valorB.toDate();

            if (valorA === valorB) return 0;
            const orden = valorA > valorB ? 1 : -1;
            return filtro.direccion === "desc" ? -orden : orden;
        });
    }

    return {
        docs: documentos.map((d) => ({
            id: d.id,
            exists: () => true,
            data: () => d.datos,
        })),
    };
};
