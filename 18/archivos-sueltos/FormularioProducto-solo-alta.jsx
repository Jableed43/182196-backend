import { useState } from "react";
import useCrearProducto from "../hooks/useCrearProducto";

// ⭐ VERSION DEL BLOQUE 4: SOLO EL ALTA.
//
//    En el bloque 5 este mismo archivo aprende a editar. Por ahora solo
//    crea, asi que NO importa `useActualizarProducto`: ese hook todavia no
//    existe, y si lo importaras el proyecto no compilaria.
function FormularioProducto({ producto, categorias, onGuardado, onCancelar }) {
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
  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const datos = { codigo, nombre, precio, stock, categoria, imagen };

    const resultado = await crearProducto(datos);

    if (!resultado) return; // fallo: el error ya esta en pantalla

    onGuardado(resultado);
  };

  const error = errorCrear;
  const ocupado = creando;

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
          {ocupado ? "Guardando..." : "Crear"}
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
// =====================================================================
