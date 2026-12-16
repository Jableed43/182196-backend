import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import useFetchProductos from "../hooks/useFetchProductos";
import useFetchCategorias from "../hooks/useFetchCategorias";
import useEliminarProducto from "../hooks/useEliminarProducto";
import FormularioProducto from "../components/FormularioProducto";

// La pantalla de administracion: la tabla, los botones y el formulario.
function AdminProductos() {
  const { usuario } = useAuth();

  const { productos, loading, error, setProductos } = useFetchProductos();
  const { categorias } = useFetchCategorias();
  const { eliminarProducto, error: errorEliminar } = useEliminarProducto();

  // Que estamos haciendo ahora mismo:
  //   null            -> nada, solo la tabla
  //   "nuevo"         -> el formulario vacio
  //   un producto     -> el formulario con sus datos
  const [editando, setEditando] = useState(null);

  // ⭐ El back ya controla esto con exigirRol("admin", "vendedor"). Aca lo
  //    repetimos para no MOSTRAR botones que van a dar 403.
  const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol);

  const manejarGuardado = (guardado) => {
    // Si el _id ya estaba en la lista es una edicion: lo reemplazamos.
    // Si no estaba, es un alta: lo agregamos.
    setProductos((anteriores) => {
      const existe = anteriores.some((producto) => producto._id === guardado._id);

      return existe
        ? anteriores.map((producto) =>
            producto._id === guardado._id ? guardado : producto,
          )
        : [...anteriores, guardado];
    });

    setEditando(null); // cerramos el formulario
  };

  const manejarBorrado = async (id) => {
    const salio = await eliminarProducto(id);
    if (!salio) return;

    setProductos((anteriores) =>
      anteriores.filter((producto) => producto._id !== id),
    );
  };

  // ⚠️ Estos if van DESPUES de todos los hooks. Si los subis arriba, en el
  //    render que devuelve temprano React llama menos hooks que en el
  //    anterior y te tira "Rendered fewer hooks than expected".
  if (loading) return <p className="cargando">Cargando productos...</p>;
  if (error) return <p className="error-mensaje">Error al cargar productos: {error}</p>;

  if (!puedeEditar) {
    return (
      <section className="tarjeta">
        <h2>Administrar productos</h2>
        <p className="error-mensaje">
          Tu usuario tiene rol &quot;{usuario?.rol || "ninguno"}&quot; y esta pantalla
          pide admin o vendedor.
        </p>
      </section>
    );
  }

  return (
    <section className="tarjeta">
      <h2>Administrar productos</h2>

      {errorEliminar && <p className="error-mensaje">{errorEliminar}</p>}

      {editando === null ? (
        <button type="button" onClick={() => setEditando("nuevo")}>
          Nuevo producto
        </button>
      ) : (
        // ⭐ EL KEY: le dice a React que, al cambiar de producto, esto es
        //    OTRO formulario. Lo monta de cero y los useState leen los
        //    valores nuevos. Sin esto, editar una fila y despues otra te
        //    deja los datos de la primera.
        <FormularioProducto
          key={editando === "nuevo" ? "nuevo" : editando._id}
          producto={editando === "nuevo" ? null : editando}
          categorias={categorias}
          onGuardado={manejarGuardado}
          onCancelar={() => setEditando(null)}
        />
      )}

      <table className="tabla">
        <thead>
          <tr>
            <th>Codigo</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Categoria</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto._id}>
              <td>{producto.codigo}</td>
              <td>{producto.nombre}</td>
              <td>${producto.precio}</td>
              <td>{producto.stock}</td>
              {/* populate("categoria", "nombre") del back: por eso hay
                  .nombre y no un id pelado. Puede venir null. */}
              <td>{producto.categoria?.nombre || "—"}</td>
              <td className="acciones">
                <button type="button" onClick={() => setEditando(producto)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="peligro"
                  onClick={() => manejarBorrado(producto._id)}
                >
                  Borrar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {productos.length === 0 && <p>Todavia no hay productos.</p>}
    </section>
  );
}

export default AdminProductos;

// =====================================================================
//  ⭐ POR QUE setProductos RECIBE UNA FUNCION Y NO UN ARRAY
//
//      setProductos([...productos, guardado])        funciona casi siempre
//      setProductos((anteriores) => [...anteriores, guardado])   ✅
//
//  La primera usa el `productos` que habia cuando se creo esa funcion. Si
//  entre medio hubo otro cambio de estado, estas partiendo de una foto
//  vieja y lo pisas.
//
//  La segunda le pide a React el valor de AHORA. Cuando el nuevo estado se
//  calcula a partir del anterior, siempre la segunda.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL 403 QUE HAY QUE PROBAR EN CLASE
//
//  `puedeEditar` esconde los botones. Eso es comodidad, NO seguridad: el
//  que esconde es el navegador, y el navegador es del usuario.
//
//  Demostralo: logueate con un usuario de rol "usuario", abri la consola y
//  mandale un POST a mano. El back contesta 403 igual. La pantalla miente
//  si quiere; el que decide es exigirRol().
//
//  🗣️ Misma idea que el CORS de la clase 17: lo que pasa en el navegador
//     es una comodidad. La regla vive en el back.
//
//  ---------------------------------------------------------------------
//  🗣️ UN DETALLE QUE SE VE AL PROBARLO
//
//  El back devuelve los productos ordenados por nombre (.sort({nombre:1})
//  en el service). Pero cuando creas uno, nosotros lo AGREGAMOS AL FINAL
//  del array: aparece abajo de todo, fuera de orden, hasta que recargues.
//
//  No esta roto: es el precio de no volver a pedir la lista. Si molesta,
//  hay dos salidas y conviene decirlas en voz alta:
//     · ordenar el array nosotros despues de agregar
//     · o volver a pedir la lista y aceptar el viaje de mas
//
//  La decision es de producto, no de React.
// =====================================================================
