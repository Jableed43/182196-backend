import { useState } from "react";

import useFetchCategorias from "../hooks/categorias/useFetchCategorias";
import useCrearCategoria from "../hooks/categorias/useCrearCategoria";
import useActualizarCategoria from "../hooks/categorias/useActualizarCategoria";
import useEliminarCategoria from "../hooks/categorias/useEliminarCategoria";

import FormularioCategoria from "../components/FormularioCategoria";
import FilaCategoria from "../components/FilaCategoria";

function Categorias() {
  // La lista vive ACA, no adentro de los hooks de escritura.
  const { categorias, setCategorias, loading, error } = useFetchCategorias();

  const { crearCategoria, loading: creando, error: errorCrear } = useCrearCategoria();
  const { actualizarCategoria, error: errorActualizar } = useActualizarCategoria();
  const { eliminarCategoria, error: errorEliminar } = useEliminarCategoria();

  // null = el formulario esta en modo "crear".
  // una categoria = esta en modo "editar" esa categoria.
  const [enEdicion, setEnEdicion] = useState(null);

  // ---------------------------------------------------------------
  //  C y U — el mismo boton, segun haya algo en edicion o no
  // ---------------------------------------------------------------
  const guardar = async (datos) => {
    if (enEdicion) {
      const actualizada = await actualizarCategoria(enEdicion._id, datos);
      if (!actualizada) return false;

      // Cambiamos SOLO la que se edito y dejamos las demas como estaban.
      setCategorias(categorias.map((c) => (c._id === actualizada._id ? actualizada : c)));
      setEnEdicion(null);
      return true;
    }

    const nueva = await crearCategoria(datos);
    if (!nueva) return false;

    setCategorias([...categorias, nueva]);
    return true;
  };

  // ---------------------------------------------------------------
  //  U — el checkbox tambien es un PATCH
  // ---------------------------------------------------------------
  const alternar = async (categoria) => {
    const actualizada = await actualizarCategoria(categoria._id, { activa: !categoria.activa });
    if (!actualizada) return;

    setCategorias(categorias.map((c) => (c._id === actualizada._id ? actualizada : c)));
  };

  // ---------------------------------------------------------------
  //  D — borrar
  // ---------------------------------------------------------------
  const borrar = async (categoria) => {
    if (!confirm(`¿Borrar la categoria "${categoria.nombre}"?`)) return;

    const salio = await eliminarCategoria(categoria._id);
    if (!salio) return;

    setCategorias(categorias.filter((c) => c._id !== categoria._id));

    // Si estabamos editando justo esa, salimos del modo edicion.
    if (enEdicion?._id === categoria._id) setEnEdicion(null);
  };

  // ⚠️ Los if de corte van DESPUES de todos los hooks. Si los ponemos
  //    arriba, React tira "Rendered fewer hooks than expected".
  if (loading) return <p className="aviso">Cargando categorias...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h2>Categorias</h2>

      <FormularioCategoria
        categoria={enEdicion}
        onGuardar={guardar}
        onCancelar={() => setEnEdicion(null)}
        guardando={creando}
        error={enEdicion ? errorActualizar : errorCrear}
      />

      {/* El error de borrar no es del formulario: va arriba de la lista */}
      {errorEliminar && <p className="error">{errorEliminar}</p>}

      {categorias.length === 0 && <p className="aviso">Todavia no hay categorias.</p>}

      <ul className="lista">
        {categorias.map((categoria) => (
          <FilaCategoria
            key={categoria._id}
            categoria={categoria}
            onEditar={setEnEdicion}
            onEliminar={borrar}
            onAlternar={alternar}
          />
        ))}
      </ul>
    </section>
  );
}

export default Categorias;

// =====================================================================
//  ⭐ POR QUE NO VOLVEMOS A PEDIR LA LISTA DESPUES DE CADA CAMBIO
//
//  Seria mas facil: un fetch de nuevo y listo. Pero cada cambio seria un
//  viaje de ida y vuelta mas, y la pantalla parpadea.
//
//  La API ya nos devuelve la categoria creada o modificada. Con eso
//  alcanza para arreglar el array que ya tenemos: map para cambiar una,
//  filter para sacar una, spread para agregar una.
// =====================================================================
