import { useState } from "react";
import useCrearProducto from "../hooks/useCrearProducto";
import useActualizarProducto from "../hooks/useActualizarProducto";

function FormularioProducto({ producto, categorias, onGuardado, onCancelar }) {
  // este form sirve tanto para la creacion como para la edicion de productos
  const esEdicion = Boolean(producto);

  // codigo
  const [codigo, setCodigo] = useState(producto?.codigo || "");
  // nombre
  const [nombre, setNombre] = useState(producto?.nombre || "");
  // precio
  const [precio, setPrecio] = useState(producto?.precio ?? "");
  // stock
  const [stock, setStock] = useState(producto?.stock ?? "");
  // categoria
  const [categoria, setCategoria] = useState(producto?.categoria?._id || "");
  // imagen
  const [imagen, setImagen] = useState(null);

  // hooks
  const {
    crearProducto,
    error: errorCrear,
    loading: creando,
  } = useCrearProducto();
  const {
    actualizarProducto,
    error: errorGuardar,
    loading: guardando,
  } = useActualizarProducto();

  // manejarEnvio
  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const datos = { codigo, nombre, precio, stock, categoria, imagen };

    const resultado = esEdicion 
    ? await actualizarProducto(producto._id, datos)
    : await crearProducto(datos)

    if(!resultado) return;

    onGuardado(resultado)
  };

    const error = errorCrear || errorGuardar;
    const ocupado = creando || guardando;

  return (
    <form className="formulario-producto" onSubmit={manejarEnvio}>
      <h3>{esEdicion ? `Editar ${producto.nombre}` : "Nuevo producto"}</h3>

      <div className="campo">
        <label htmlFor="codigo">Codigo</label>
        <input
          id="codigo"
          type="text"
          value={codigo}
          onChange={(evento) => setCodigo(evento.target.value)}
        />
      </div>

      <div className="campo">
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          type="text"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
      </div>

      <div className="campo">
        <label htmlFor="precio">Precio</label>
        <input
          id="precio"
          type="number"
          step="0.01"
          value={precio}
          onChange={(evento) => setPrecio(evento.target.value)}
        />
      </div>

      <div className="campo">
        <label htmlFor="stock">Stock</label>
        <input
          id="stock"
          type="number"
          value={stock}
          onChange={(evento) => setStock(evento.target.value)}
        />
      </div>

      <div className="campo">
        <label htmlFor="categoria">Categoria</label>
        {/* Las opciones salen de la base, no estan escritas a mano */}
        <select
          id="categoria"
          value={categoria}
          onChange={(evento) => setCategoria(evento.target.value)}
        >
          <option value="">Sin categoria</option>
          {categorias.map((unaCategoria) => (
            <option key={unaCategoria._id} value={unaCategoria._id}>
              {unaCategoria.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="imagen">Imagen</label>
        <input
          id="imagen"
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={(evento) => setImagen(evento.target.files[0] || null)}
        />
      </div>

      {error && <p className="error-mensaje">{error}</p>}

      <div className="acciones">
        <button type="submit" disabled={ocupado}>
          {ocupado ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear"}
        </button>
        <button type="button" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default FormularioProducto;
