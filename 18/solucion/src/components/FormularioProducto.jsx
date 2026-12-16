import { useState } from "react";
import useCrearProducto from "../hooks/useCrearProducto";
import useActualizarProducto from "../hooks/useActualizarProducto";

// ⭐ UN SOLO FORMULARIO PARA ALTA Y EDICION.
//
//    Si `producto` viene null  -> es un alta    -> POST
//    Si `producto` viene cargado -> es edicion  -> PATCH
//
//    Es el mismo HTML las dos veces. Lo unico que cambia son los valores
//    iniciales y a que hook le pedimos que guarde.
function FormularioProducto({ producto, categorias, onGuardado, onCancelar }) {
  const esEdicion = Boolean(producto);

  // Un useState por campo. Arrancan con lo que tenga el producto, o vacios.
  const [codigo, setCodigo] = useState(producto?.codigo || "");
  const [nombre, setNombre] = useState(producto?.nombre || "");
  const [precio, setPrecio] = useState(producto?.precio ?? "");
  const [stock, setStock] = useState(producto?.stock ?? "");
  const [categoria, setCategoria] = useState(producto?.categoria?._id || "");

  // ⚠️ El input de archivo NO se controla con value. Un <input type="file">
  //    es de solo lectura por seguridad: el navegador no te deja escribirle
  //    una ruta. Guardamos el File que eligio el usuario, no el texto.
  const [imagen, setImagen] = useState(null);

  const { crearProducto, loading: creando, error: errorCrear } = useCrearProducto();
  const {
    actualizarProducto,
    loading: guardando,
    error: errorGuardar,
  } = useActualizarProducto();

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const datos = { codigo, nombre, precio, stock, categoria, imagen };

    const resultado = esEdicion
      ? await actualizarProducto(producto._id, datos)
      : await crearProducto(datos);

    if (!resultado) return; // fallo: el error ya esta en pantalla

    onGuardado(resultado);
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

// =====================================================================
//  ⭐ LO QUE EL FORMULARIO NO HACE
//
//  No tiene fetch. No sabe que existe una API. Recibe las categorias ya
//  cargadas y avisa hacia arriba con onGuardado(). Toda la conversacion
//  con el back esta en los dos hooks.
//
//  Por eso este archivo vive en components/ y no en pages/: no es una
//  pantalla, es una pieza que una pantalla usa.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL ESTADO INICIAL SE LEE UNA SOLA VEZ
//
//      useState(producto?.nombre || "")
//
//  Ese valor se usa en el PRIMER render y nunca mas. Si el padre cambia
//  el producto (clic en "Editar" de otra fila) y React reusa el mismo
//  componente, los inputs se quedan con los datos del anterior.
//
//  ✅ La solucion esta en la pantalla, no aca: se le pasa un `key`
//     distinto por producto. Un key distinto es, para React, OTRO
//     componente: lo desmonta y lo monta de cero, con el useState
//     leyendo los valores nuevos. Ver AdminProductos.jsx.
//
//  🗣️ Es el mismo `key` de las listas, usado a proposito. No sirve solo
//     para que React no se queje: sirve para decirle "esto es otra cosa".
// =====================================================================
