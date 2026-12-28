import { useEffect, useState } from "react";

// El mismo molde que FormularioCategoria, con dos campos mas y UNA cosa
// nueva: el <select> de categorias.
function FormularioProducto({ producto, categorias, onGuardar, onCancelar, guardando, error }) {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");

  useEffect(() => {
    setNombre(producto ? producto.nombre : "");
    setPrecio(producto ? producto.precio : "");

    // ⭐ OJO ACA. El producto que llega viene con populate, asi que
    //    `producto.categoria` NO es un id: es un objeto { _id, nombre }.
    //    El <select> necesita el id, que es lo que guarda el value.
    setCategoria(producto?.categoria?._id || "");
  }, [producto]);

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const salioBien = await onGuardar({
      nombre,
      // ⭐ El input devuelve SIEMPRE un string, aunque sea type="number".
      //    Si mandamos "2100" el modelo lo castea, pero mejor mandarlo
      //    como numero y que quede claro.
      precio: Number(precio),
      categoria,
    });

    if (salioBien && !producto) {
      setNombre("");
      setPrecio("");
      setCategoria("");
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <h3>{producto ? "Editar producto" : "Nuevo producto"}</h3>

      <label>
        Nombre
        <input
          type="text"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
      </label>

      <label>
        Precio
        <input
          type="number"
          value={precio}
          onChange={(evento) => setPrecio(evento.target.value)}
        />
      </label>

      {/* ⭐ EL SELECT: un recurso que depende del otro.
          Las opciones salen de la API de categorias. */}
      <label>
        Categoria
        <select
          value={categoria}
          onChange={(evento) => setCategoria(evento.target.value)}
        >
          <option value="">— sin categoria —</option>

          {categorias.map((unaCategoria) => (
            <option key={unaCategoria._id} value={unaCategoria._id}>
              {unaCategoria.nombre}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : producto ? "Guardar cambios" : "Crear"}
        </button>

        {producto && (
          <button type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default FormularioProducto;

// =====================================================================
//  ⭐ LO QUE VIAJA ES EL _id, NO EL NOMBRE
//
//  El <option> muestra "almacen" pero su value es el _id. Eso es lo que
//  se manda al back y lo que se guarda en el campo `categoria` del
//  producto. El nombre no se guarda en ningun lado: se busca cada vez
//  con populate.
//
//  🗣️ Es lo mismo que en MySQL: la tabla productos guardaba el
//     categoria_id, no el texto.
// =====================================================================
