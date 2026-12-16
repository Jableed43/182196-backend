import useFetchProductos from "../hooks/useFetchProductos";

function Productos() {
  const { productos, loading, error } = useFetchProductos();

  // Manejar los errores
  if (loading) return <p className="cargando">Cargando productos...</p>;
  if (error) return <p className="error-mensaje">Error al cargar productos: {error}</p>;

  return (
    <section className="tarjeta productos">
      <h2>Catalogo</h2>

      <div className="grid-productos">
        {productos.map((producto) => (
          <article className="tarjeta-producto" key={producto._id}>
            {/* CLASE 18 — la imagen que subio el formulario de admin.
                El back guarda una URL en producto.imagen (o null). */}
            {producto.imagen && (
              <img
                className="imagen-producto"
                src={producto.imagen}
                alt={producto.nombre}
              />
            )}
            <h3>{producto.nombre}</h3>
            <p className="precio">${producto.precio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Productos;
