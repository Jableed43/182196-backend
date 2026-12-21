import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import useFetchProductos from "../hooks/useFetchProductos";
import useFetchCategorias from "../hooks/useFetchCategorias";
import FormularioProducto from "../components/FormularioProducto";

// ⭐ LA PANTALLA CON LA QUE TERMINA LA CLASE: listar y dar de alta.
//
//    Editar y borrar NO estan. Llegan despues. Esta version hace una
//    cosa sola y la hace entera: ves la lista, creas, aparece la fila.
function AdminProductos() {
  const { usuario } = useAuth();

  const { productos, loading, error, setProductos } = useFetchProductos();
  const { categorias } = useFetchCategorias();

  // false -> solo la tabla
  // true  -> ademas, el formulario vacio
  const [creando, setCreando] = useState(false);

  // ⭐ El back ya controla esto con exigirRol("admin", "vendedor"). Aca lo
  //    repetimos para no MOSTRAR un boton que va a dar 403.
  const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol);

  const manejarGuardado = (creado) => {
    // ⭐ La funcion le pide a React el valor de AHORA, no la foto vieja.
    //    Siempre asi cuando el estado nuevo sale del anterior.
    setProductos((anteriores) => [...anteriores, creado]);
    setCreando(false); // cerramos el formulario
  };

  // ⚠️ Estos if van DESPUES de todos los hooks. Si los subis arriba, en el
  //    render que devuelve temprano React llama menos hooks que en el
  //    anterior y te tira "Rendered fewer hooks than expected".
  if (loading) return <p className="cargando">Cargando productos...</p>;
  if (error)
    return <p className="error-mensaje">Error al cargar productos: {error}</p>;

  if (!puedeEditar) {
    return (
      <section className="tarjeta">
        <h2>Administrar productos</h2>
        <p className="error-mensaje">
          Tu usuario tiene rol &quot;{usuario?.rol || "ninguno"}&quot; y esta
          pantalla pide admin o vendedor.
        </p>
      </section>
    );
  }

  return (
    <section className="tarjeta">
      <h2>Administrar productos</h2>

      {creando ? (
        <FormularioProducto
          categorias={categorias}
          onGuardado={manejarGuardado}
          onCancelar={() => setCreando(false)}
        />
      ) : (
        <button type="button" onClick={() => setCreando(true)}>
          Nuevo producto
        </button>
      )}

      <table className="tabla">
        <thead>
          <tr>
            <th>Codigo</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Categoria</th>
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
//  ⭐ POR QUE LA FILA APARECE SIN RECARGAR
//
//  El hook de crear devuelve el documento que armo el back, con su _id.
//  Nosotros lo metemos en el array y React vuelve a dibujar la tabla.
//
//  La otra salida era volver a pedir toda la lista. Funciona igual, pero
//  es un viaje de mas a la API para traer algo que ya tenemos.
//
//  ---------------------------------------------------------------------
//  🗣️ UN DETALLE QUE SE VE AL PROBARLO
//
//  El back devuelve los productos ordenados por nombre. Nosotros agregamos
//  el nuevo AL FINAL: aparece abajo de todo, fuera de orden, hasta que
//  recargues. No esta roto, es el precio de no volver a pedir la lista.
//
//  ---------------------------------------------------------------------
//  ⚠️ ESCONDER UN BOTON NO ES SEGURIDAD
//
//  `puedeEditar` esconde el boton. El que esconde es el navegador, y el
//  navegador es del usuario. El que decide de verdad es exigirRol() en el
//  back: aunque mandes el POST a mano, contesta 403.
// =====================================================================
