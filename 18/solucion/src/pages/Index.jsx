import { Link } from "react-router-dom";

// Index — vive en "/". Landing simple: no pide datos a la API.
function Index() {
  return (
    <section className="tarjeta index">
      <h2>Bienvenido</h2>
      <p>
        Esta app es el cliente de la API de la tienda que venimos construyendo.
        Desde aca se entra al catalogo, al registro y al login. El token lo
        maneja <code>src/utils/api.js</code>: las pantallas no lo ven.
      </p>
      <p>
        Si entras con un usuario <strong>admin</strong> o{" "}
        <strong>vendedor</strong> aparecen dos pantallas mas en el menu:
        categorias y administrar productos. Ahi se crea, se edita y se borra
        contra la API — incluida la imagen.
      </p>
      <Link to="/productos" className="boton-link">
        Ver el catalogo →
      </Link>
    </section>
  );
}

export default Index;
