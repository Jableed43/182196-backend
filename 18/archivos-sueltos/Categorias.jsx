import { useState } from "react";
import useFetchCategorias from "../hooks/useFetchCategorias";
import useCrearCategoria from "../hooks/useCrearCategoria";
import useEliminarCategoria from "../hooks/useEliminarCategoria";

// El CRUD mas simple del proyecto: dos campos, sin archivo, sin
// referencias a otra coleccion. Por eso empezamos por aca.
function Categorias() {
  // Un useState por campo del formulario, como siempre.
  const [nombre, setNombre] = useState("");

  // Un hook por operacion. Tres hooks, tres fetch a la vista.
  const { categorias, loading, error, setCategorias } = useFetchCategorias();
  const { crearCategoria, loading: creando, error: errorCrear } = useCrearCategoria();
  const { eliminarCategoria, error: errorEliminar } = useEliminarCategoria();

  const manejarAlta = async (evento) => {
    evento.preventDefault();

    const nueva = await crearCategoria(nombre);
    if (!nueva) return; // fallo: el error ya esta en errorCrear

    // ⭐ ACA ESTA LA CLASE: la pantalla se actualiza SIN volver a pedir
    //    la lista. El POST ya nos devolvio el documento creado, con su
    //    _id. Lo agregamos al array que ya teniamos.
    setCategorias([...categorias, nueva]);
    setNombre(""); // y vaciamos el input
  };

  const manejarBorrado = async (id) => {
    const salio = await eliminarCategoria(id);
    if (!salio) return;

    // Mismo criterio: sacamos la que se borro, no recargamos todo.
    setCategorias(categorias.filter((categoria) => categoria._id !== id));
  };

  if (loading) return <p className="cargando">Cargando categorias...</p>;
  if (error) return <p className="error-mensaje">Error al cargar categorias: {error}</p>;

  return (
    <section className="tarjeta">
      <h2>Categorias</h2>

      <form className="formulario-linea" onSubmit={manejarAlta}>
        <input
          type="text"
          placeholder="Nombre de la categoria"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
        <button type="submit" disabled={creando}>
          {creando ? "Creando..." : "Agregar"}
        </button>
      </form>

      {errorCrear && <p className="error-mensaje">{errorCrear}</p>}
      {errorEliminar && <p className="error-mensaje">{errorEliminar}</p>}

      <ul className="lista-simple">
        {categorias.map((categoria) => (
          <li key={categoria._id}>
            <span>{categoria.nombre}</span>
            <button
              type="button"
              className="peligro"
              onClick={() => manejarBorrado(categoria._id)}
            >
              Borrar
            </button>
          </li>
        ))}
      </ul>

      {categorias.length === 0 && <p>Todavia no hay categorias.</p>}
    </section>
  );
}

export default Categorias;

// =====================================================================
//  ⭐ ACTUALIZAR LA PANTALLA: DOS CAMINOS
//
//  Despues de crear o borrar, la lista que esta en pantalla quedo vieja.
//  Hay dos formas de arreglarlo:
//
//  1. VOLVER A PEDIR la lista entera al back.
//     Siempre es la verdad, pero es un viaje de ida y vuelta mas, y
//     mientras tanto la pantalla parpadea.
//
//  2. TOCAR EL ESTADO que ya tenemos (lo que hace este archivo).
//     Instantaneo. El POST nos devolvio el documento creado y el DELETE
//     nos dijo que salio bien: con eso alcanza para saber como quedo la
//     lista.
//
//  ⚠️ El 2 tiene un riesgo: si el back le hizo algo al dato que vos no
//     replicas, la pantalla miente hasta el proximo F5. Probalo en
//     clase: el modelo de categoria tiene lowercase: true. Escribi
//     "ELECTRONICA" y fijate que aparece en minuscula igual... porque no
//     estamos inventando el objeto, estamos usando EL QUE DEVOLVIO EL
//     BACK. Si en vez de `nueva` hicieramos [...categorias, { nombre }],
//     la pantalla mostraria "ELECTRONICA" y la base diria otra cosa.
//
//  🗣️ Por eso crearCategoria devuelve el documento y no solo true.
//
//  ---------------------------------------------------------------------
//  ⚠️ Y UN AGUJERO DEL BACK, PARA MIRAR JUNTOS
//
//  Abri src/routes/categoria.routes.js. El POST y el DELETE de categorias
//  NO tienen `proteger` ni `exigirRol`. Los de productos si.
//
//  O sea: esta pantalla anda sin estar logueado. El fetchConToken manda
//  el header igual, pero al back no le importa.
//
//  No esta "mal escrito el front": falta un middleware en el back. Es un
//  ejercicio de tres lineas y lo dejamos anotado.
// =====================================================================
