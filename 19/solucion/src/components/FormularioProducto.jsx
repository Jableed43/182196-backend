import { useState } from "react";
import useCrearProducto from "../hooks/useCrearProducto";

// ⭐ EL FORMULARIO DE ALTA.
//
//    Un useState por campo, como siempre. Arrancan todos vacios: este
//    formulario solo da de alta, no edita nada.
function FormularioProducto({ categorias, onGuardado, onCancelar }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [categoria, setCategoria] = useState("");

  // ⚠️ El input de archivo NO se controla con value. Un <input type="file">
  //    es de solo lectura por seguridad: el navegador no te deja escribirle
  //    una ruta. Guardamos el File que eligio el usuario, no un texto.
  const [imagen, setImagen] = useState(null);

  const { crearProducto, loading, error } = useCrearProducto();

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const datos = { codigo, nombre, precio, stock, categoria, imagen };
    const creado = await crearProducto(datos);

    if (!creado) return; // fallo: el error ya esta en pantalla

    onGuardado(creado);
  };

  return (
    <form className="formulario-producto" onSubmit={manejarEnvio}>
      <h3>Nuevo producto</h3>

      <div className="campo">
        <label htmlFor="codigo">Codigo</label>
        <input
          id="codigo"
          type="text"
          value={codigo}
          onChange={(evento) => setCodigo(evento.target.value)}
        />
      </div>

      {/* 🗣️ Los tres campos que siguen son el mismo bloque de arriba con
          otro nombre. Pegalos y cambiales el nombre: no hay nada nuevo. */}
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

      {/* ⭐ EL CAMPO DEL DIA: el unico que no es texto */}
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
        <button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Crear"}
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
//  con el back esta en el hook.
//
//  Por eso este archivo vive en components/ y no en pages/: no es una
//  pantalla, es una pieza que una pantalla usa.
// =====================================================================
