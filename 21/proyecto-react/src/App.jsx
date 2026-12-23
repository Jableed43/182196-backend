import { useState } from "react";

import Categorias from "./pages/Categorias";
import Productos from "./pages/Productos";

// Sin router: la maqueta tiene dos pantallas y se cambia con un boton.
// El router es la clase 17 y ya esta dado; aca solo estorbaria.
function App() {
  const [vista, setVista] = useState("categorias");

  return (
    <main>
      <h1>Tienda — maqueta</h1>
      <p className="aviso">
        Clase 20 · categorias y productos, sin login y sin imagenes.
        <br />
        No es el integrador: esta en otra carpeta, otra base y otro puerto.
      </p>

      <nav className="botones">
        <button
          onClick={() => setVista("categorias")}
          disabled={vista === "categorias"}
        >
          Categorias
        </button>

        <button
          onClick={() => setVista("productos")}
          disabled={vista === "productos"}
        >
          Productos
        </button>
      </nav>

      {vista === "categorias" ? <Categorias /> : <Productos />}
    </main>
  );
}

export default App;
