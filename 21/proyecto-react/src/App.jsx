import { useState } from "react";

import Categorias from "./pages/Categorias";
import Productos from "./pages/Productos";
import Ventas from "./pages/Ventas";

// Sin router: la maqueta tiene tres pantallas y se cambia con un boton.
// El router es la clase 17 y ya esta dado; aca solo estorbaria.
function App() {
  const [vista, setVista] = useState("productos");

  return (
    <main>
      <h1>Tienda — maqueta</h1>
      <p className="aviso">
        Clase 21 · categorias y productos en MongoDB, ventas en Firestore.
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

        <button
          onClick={() => setVista("ventas")}
          disabled={vista === "ventas"}
        >
          Ventas
        </button>
      </nav>

      {vista === "categorias" && <Categorias />}
      {vista === "productos" && <Productos />}
      {vista === "ventas" && <Ventas />}
    </main>
  );
}

export default App;
