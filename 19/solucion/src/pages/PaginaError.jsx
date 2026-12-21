import { Link } from "react-router-dom";

// Ruta comodin ("*"): atrapa cualquier URL que no matcheo ninguna otra ruta.
function PaginaError() {
  return (
    <section className="tarjeta pagina-error">
      <h2>404 — Pagina no encontrada</h2>
      <p>La ruta que buscas no existe.</p>
      <Link to="/">Volver al inicio</Link>
    </section>
  );
}

export default PaginaError;
