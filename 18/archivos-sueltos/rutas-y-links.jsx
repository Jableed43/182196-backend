// =====================================================================
//  LOS DOS RETOQUES DE NAVEGACION DE LA CLASE 18
// =====================================================================

// ---------------------------------------------------------------------
//  1 · src/main.jsx — los imports y las dos rutas nuevas
// ---------------------------------------------------------------------

import Categorias from "./pages/Categorias";
import AdminProductos from "./pages/AdminProductos";

// ...y adentro de children, abajo de { path: "productos", ... }:

// ⭐ "admin/productos" es una ruta sola, con una barra adentro: no hace
//    falta anidar nada para que la URL tenga dos tramos.
{ path: "categorias", element: <Categorias /> },
{ path: "admin/productos", element: <AdminProductos /> },

// ---------------------------------------------------------------------
//  2 · src/pages/Layout.jsx — los links, solo para quien puede entrar
// ---------------------------------------------------------------------

// arriba, al lado del useAuth():
const puedeEditar = ["admin", "vendedor"].includes(usuario?.rol);

// y en el <nav>, abajo del link de "Mi perfil":
{puedeEditar && <Link to="/categorias">Categorias</Link>}
{puedeEditar && <Link to="/admin/productos">Administrar</Link>}

// ⚠️ Esconder un link no protege nada: el back lo hace con exigirRol().
//    Sirve para no ofrecerle al usuario una pantalla que le va a dar 403.
