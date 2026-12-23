// Un producto de la lista. Igual que FilaCategoria, sin checkbox.
function FilaProducto({ producto, onEditar, onEliminar }) {
  return (
    <li className="fila">
      <div className="texto">
        <strong>{producto.nombre}</strong>
        <span>
          ${producto.precio}
          {/* ⭐ Gracias al populate podemos mostrar el NOMBRE de la
              categoria. Sin populate aca habria un _id ilegible. */}
          {producto.categoria ? ` · ${producto.categoria.nombre}` : " · sin categoria"}
        </span>
      </div>

      <button onClick={() => onEditar(producto)}>Editar</button>
      <button onClick={() => onEliminar(producto)}>Borrar</button>
    </li>
  );
}

export default FilaProducto;
