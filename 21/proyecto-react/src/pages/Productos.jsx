import { useState } from "react";

import useFetchProductos from "../hooks/productos/useFetchProductos";
import useCrearProducto from "../hooks/productos/useCrearProducto";
import useActualizarProducto from "../hooks/productos/useActualizarProducto";
import useEliminarProducto from "../hooks/productos/useEliminarProducto";

// ⭐ El hook de categorias YA EXISTIA. No escribimos nada nuevo para
//    llenar el <select>: reusamos el GET que ya estaba hecho.
import useFetchCategorias from "../hooks/categorias/useFetchCategorias";

import FormularioProducto from "../components/FormularioProducto";
import FilaProducto from "../components/FilaProducto";

function Productos() {
  const { productos, setProductos, loading, error } = useFetchProductos();

  // Dos pedidos distintos a dos endpoints distintos, en la misma
  // pantalla. Salen al mismo tiempo: ninguno espera al otro.
  const { categorias } = useFetchCategorias();

  const { crearProducto, loading: creando, error: errorCrear } = useCrearProducto();
  const { actualizarProducto, error: errorActualizar } = useActualizarProducto();
  const { eliminarProducto, error: errorEliminar } = useEliminarProducto();

  const [enEdicion, setEnEdicion] = useState(null);

  const guardar = async (datos) => {
    if (enEdicion) {
      const actualizado = await actualizarProducto(enEdicion._id, datos);
      if (!actualizado) return false;

      setProductos(productos.map((p) => (p._id === actualizado._id ? actualizado : p)));
      setEnEdicion(null);
      return true;
    }

    const nuevo = await crearProducto(datos);
    if (!nuevo) return false;

    setProductos([...productos, nuevo]);
    return true;
  };

  const borrar = async (producto) => {
    if (!confirm(`¿Borrar el producto "${producto.nombre}"?`)) return;

    const salio = await eliminarProducto(producto._id);
    if (!salio) return;

    setProductos(productos.filter((p) => p._id !== producto._id));

    if (enEdicion?._id === producto._id) setEnEdicion(null);
  };

  if (loading) return <p className="aviso">Cargando productos...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h2>Productos</h2>

      <FormularioProducto
        producto={enEdicion}
        categorias={categorias}
        onGuardar={guardar}
        onCancelar={() => setEnEdicion(null)}
        guardando={creando}
        error={enEdicion ? errorActualizar : errorCrear}
      />

      {errorEliminar && <p className="error">{errorEliminar}</p>}

      {productos.length === 0 && <p className="aviso">Todavia no hay productos.</p>}

      <ul className="lista">
        {productos.map((producto) => (
          <FilaProducto
            key={producto._id}
            producto={producto}
            onEditar={setEnEdicion}
            onEliminar={borrar}
          />
        ))}
      </ul>
    </section>
  );
}

export default Productos;
