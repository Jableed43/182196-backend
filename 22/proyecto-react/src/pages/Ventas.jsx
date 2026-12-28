import { useState } from "react";

import useFetchVentas from "../hooks/ventas/useFetchVentas";
import useCrearVenta from "../hooks/ventas/useCrearVenta";
import useEntregarVenta from "../hooks/ventas/useEntregarVenta";
import useEliminarVenta from "../hooks/ventas/useEliminarVenta";

// ⭐ El hook de productos YA EXISTIA, de la clase 20. No escribimos nada
//    nuevo para llenar el <select>.
//
//    Y fijate que raro: este <select> se llena con datos de MONGO para
//    crear algo que se guarda en FIRESTORE. La pantalla habla con las
//    dos bases y no se entera.
import useFetchProductos from "../hooks/productos/useFetchProductos";

function Ventas() {
    const { ventas, setVentas, loading, error } = useFetchVentas();
    const { productos } = useFetchProductos();

    const { crearVenta, loading: creando, error: errorCrear } = useCrearVenta();
    const { entregarVenta, error: errorEntregar } = useEntregarVenta();
    const { eliminarVenta, error: errorEliminar } = useEliminarVenta();

    // Un useState por campo, como siempre.
    const [productoId, setProductoId] = useState("");
    const [cantidad, setCantidad] = useState(1);

    const guardar = async (evento) => {
        evento.preventDefault();

        const nueva = await crearVenta({ productoId, cantidad: Number(cantidad) });
        if (!nueva) return;

        // La venta nueva va PRIMERO: el back las devuelve de la mas
        // nueva a la mas vieja, asi que la lista queda igual.
        setVentas([nueva, ...ventas]);

        setProductoId("");
        setCantidad(1);
    };

    const entregar = async (venta) => {
        const actualizada = await entregarVenta(venta.id);
        if (!actualizada) return;

        setVentas(ventas.map((v) => (v.id === actualizada.id ? actualizada : v)));
    };

    const borrar = async (venta) => {
        if (!confirm(`¿Borrar la venta de ${venta.nombreProducto}?`)) return;

        const salio = await eliminarVenta(venta.id);
        if (!salio) return;

        setVentas(ventas.filter((v) => v.id !== venta.id));
    };

    // ⚠️ Los early return van DESPUES de todos los hooks.
    if (loading) return <p className="aviso">Cargando ventas...</p>;
    if (error) return <p className="error">{error}</p>;

    return (
        <section>
            <h2>Ventas</h2>

            <form onSubmit={guardar} className="formulario">
                <h3>Nueva venta</h3>

                <label>
                    Producto
                    <select
                        value={productoId}
                        onChange={(evento) => setProductoId(evento.target.value)}
                    >
                        <option value="">— elegi un producto —</option>

                        {productos.map((producto) => (
                            <option key={producto._id} value={producto._id}>
                                {producto.nombre} — ${producto.precio}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Cantidad
                    <input
                        type="number"
                        value={cantidad}
                        onChange={(evento) => setCantidad(evento.target.value)}
                    />
                </label>

                {errorCrear && <p className="error">{errorCrear}</p>}

                <div className="botones">
                    <button type="submit" disabled={creando}>
                        {creando ? "Guardando..." : "Registrar venta"}
                    </button>
                </div>
            </form>

            {errorEntregar && <p className="error">{errorEntregar}</p>}
            {errorEliminar && <p className="error">{errorEliminar}</p>}

            {ventas.length === 0 && <p className="aviso">Todavia no hay ventas.</p>}

            <ul className="lista">
                {ventas.map((venta) => (
                    <li key={venta.id} className="fila">
                        <span>
                            <strong>{venta.nombreProducto}</strong> × {venta.cantidad}
                            {" — $"}{venta.total}
                            {venta.entregada && " ✅"}
                        </span>

                        <span className="botones">
                            {!venta.entregada && (
                                <button onClick={() => entregar(venta)}>Entregar</button>
                            )}

                            <button onClick={() => borrar(venta)}>Borrar</button>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default Ventas;


// =====================================================================
//  ⭐ NO HAY NADA DE FIRESTORE EN ESTA PANTALLA
//
//  Ni un import de firebase, ni una mencion. El front le pega a
//  /api/ventas igual que le pega a /api/productos, y ni se entera de que
//  del otro lado hay otra base de datos.
//
//  🗣️ Por eso Firestore se llama "auxiliar": se sumo al proyecto sin
//     obligar a cambiar nada de lo que ya estaba.
// =====================================================================
