// Una categoria de la lista, con sus tres acciones.
// No tiene estado ni fetch: solo muestra y avisa para arriba.
function FilaCategoria({ categoria, onEditar, onEliminar, onAlternar }) {
  return (
    <li className={categoria.activa ? "fila" : "fila inactiva"}>
      {/* El checkbox tambien es un PATCH: cambia `activa` */}
      <input
        type="checkbox"
        checked={categoria.activa}
        onChange={() => onAlternar(categoria)}
      />

      <div className="texto">
        <strong>{categoria.nombre}</strong>
        <span>{categoria.activa ? "activa" : "inactiva"}</span>
      </div>

      <button onClick={() => onEditar(categoria)}>Editar</button>
      <button onClick={() => onEliminar(categoria)}>Borrar</button>
    </li>
  );
}

export default FilaCategoria;
