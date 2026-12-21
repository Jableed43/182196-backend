import Categorias from "./pages/Categorias";

// Sin router: por ahora la maqueta tiene una sola pantalla.
// Cuando agreguemos productos, aca va el boton para cambiar de una a otra.
function App() {
  return (
    <main>
      <h1>Tienda — maqueta</h1>
      <p className="aviso">
        Clase 20 · punto de partida: categorias andando de punta a punta.
        <br />
        No es el integrador: esta en otra carpeta, otra base y otro puerto.
      </p>

      <Categorias />
    </main>
  );
}

export default App;
