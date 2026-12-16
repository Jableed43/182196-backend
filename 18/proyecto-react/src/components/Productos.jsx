import useApi from "../hooks/useApi";

// ⭐ EL MISMO COMPONENTE, PERO CON EL HOOK
//
// Antes esto tenía 2 useState y 1 useEffect. Ahora tiene UNA línea.
// Eso es para lo que sirve un custom hook: la lógica se fue, el
// componente quedó con lo suyo, que es dibujar.
function Productos() {
  const { datos: productos, error, cargando } = useApi("/productos");

  if (cargando) return <p className="aviso">Cargando catálogo…</p>;
  if (error) return <p className="error">No se pudo cargar el catálogo: {error}</p>;

  return (
    <div className="caja">
      <h2>Catálogo ({productos.length})</h2>
      <ul>
        {productos.map((producto) => (
          <li key={producto._id}>
            {producto.codigo} — {producto.nombre} — ${producto.precio}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Productos;

// =====================================================================
//  ⭐ COMPARAR CON LA VERSION ANTERIOR ES EL BLOQUE 1 ENTERO
//
//  Antes:                              Ahora:
//    const [productos, setProductos]     const { datos, error, cargando }
//      = useState([]);                     = useApi("/productos");
//    const [error, setError]
//      = useState(null);
//    useEffect(() => {
//      api.get("/productos")
//        .then(setProductos)
//        .catch(e => setError(e.message));
//    }, []);
//
//  🗣️ La pregunta para la clase: ¿cuántas veces ibas a escribir ese
//     bloque de 8 líneas? Una por cada componente que pide datos.
//
//  ---------------------------------------------------------------------
//  ⭐ Y APARECIO EL `cargando`, QUE ANTES NO ESTABA
//
//  No lo agregamos: vino de arriba. El hook ya lo traía, así que usarlo
//  salió gratis. Eso es lo otro que da un hook — una vez que la lógica
//  está en un solo lugar, mejorarla mejora a TODOS los que la usan.
//
//  ---------------------------------------------------------------------
//  ⭐ QUE ESTO ANDE SIN LOGIN SIGUE SIENDO EL PUNTO
//
//  "Protegido" no es una propiedad de la API entera, sino de cada ruta.
//  El catálogo es público; crear y borrar, no.
//
//  ---------------------------------------------------------------------
//  💡 EJERCICIO: creá un producto desde el panel y mirá que el catálogo
//     NO se actualiza. ¿Por qué?
//
//     Porque la lista se cargó una sola vez, al montar, y este
//     componente no se entera de lo que hace Panel. Es un problema de
//     React, no de la API: hay que subir el estado a App, o devolver
//     también un `recargar` desde el hook.
// =====================================================================
