import { Link, Outlet } from "react-router-dom";
import "../App.css";
import { useAuth } from "../context/AuthContext";

// Un Layout es un componente contenedor que define la estructura visual
// compartida entre varias rutas (nav, header, footer) y usa <Outlet /> para
// renderizar el contenido de cada subruta en el lugar exacto donde lo ponés.
//
// En lugar de duplicar el header en cada pagina, lo definis una sola vez.
function Layout() {
  const { usuario, logout } = useAuth();

  // ⭐ CLASE 18 — los links de administracion solo para quien puede entrar.
  //    Esconder un link no protege nada (el back lo hace con exigirRol);
  //    sirve para no ofrecerle al usuario una pantalla que le va a dar 403.
  const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol);

  return (
    <main className="app">
      <h1>Tienda</h1>

      <header className="header-principal">
        <nav className="nav-principal">
          <Link to="/">Inicio</Link>
          <Link to="/productos">Productos</Link>
          {usuario && <Link to="/perfil">Mi perfil</Link>}
          {puedeEditar && <Link to="/categorias">Categorias</Link>}
          {puedeEditar && <Link to="/admin/productos">Administrar</Link>}
        </nav>

        <div className="sesion">
          {usuario ? (
            <>
              <span>Hola, {usuario.nombre}</span>
              <button type="button" onClick={logout}>
                Cerrar sesion
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Iniciar sesion</Link>
              <Link to="/registro">Registrarme</Link>
            </>
          )}
        </div>
      </header>

      {/* Outlet representa toda pagina que use este layout */}
      <Outlet />
    </main>
  );
}

export default Layout;
