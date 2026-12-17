import { useState } from "react";
import FormularioProducto from "../components/FormularioProducto";
import { useAuth } from "../context/AuthContext";
import useFetchCategorias from "../hooks/useFetchCategorias";
import useFetchProductos from "../hooks/useFetchProductos";

function AdminProductos() {
    const { usuario } = useAuth()

    const { productos, loading, error, setProductos } = useFetchProductos();
    const { categorias } = useFetchCategorias();

    // Que estamos haciendo? editando o creando? o nada
    const [editando, setEditando] = useState(null);

    // el usuario que tenemos guardado, tiene alguno de estos roles?
    // si lo tiene entonces posee true, de lo contrario posee false
    const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol)

    // funcion para manejar el guardado
    const manejarGuardado = (guardado) => {
        // si el id ya estaba en la lista de edicion lo reemplazamos
        // si no estaba en la lista de edicion es un alta lo agregamos
        setProductos((anteriores) => {
            const existe = anteriores.some((producto) => producto._id === guardado._id)

            return existe
            ? anteriores.map((producto) => 
                producto._id === guardado._id ? guardado : producto,     
        )
        : [...anteriores, guardado]

        })
        setEditando(null) // cerrar el formulario
    }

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

  // ahora si... si tiene los roles...
  return (
    <section className="tarjeta">
        <h2> Administrar productos </h2>

        {
            editando === null ? (
                <button type="button" onClick={() => setEditando("nuevo")} > Nuevo producto </button>
            ) : (
                // necesitamos una key porque si cambiamos de producto, seria otro formulario
                // de esta forma react lo monta desde cero
                // sin esto, al editar un registro y despues otro deja los datos del primero
                <FormularioProducto
                key={ editando === "nuevo" ? "nuevo" : editando._id }
                producto={ editando === "nuevo" ? null : editando }
                categorias={ categorias }
                onGuardado={ manejarGuardado }
                onCancelar={ () => setEditando(null) }
                />
            )
        }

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
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {productos.length === 0 && <p>Todavia no hay productos.</p>}
    </section>
  )

}

export default AdminProductos;
