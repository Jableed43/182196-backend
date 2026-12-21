import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import Layout from "./pages/Layout";
import Index from "./pages/Index";
import Productos from "./pages/Productos";
import AdminProductos from "./pages/AdminProductos";
import Perfil from "./pages/Perfil";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import OlvideMiPassword from "./pages/OlvideMiPassword";
import ResetPassword from "./pages/ResetPassword";
import PaginaError from "./pages/PaginaError";
import { AuthProvider } from "./context/AuthContext";

// createBrowserRouter se encarga de armar las rutas de tu aplicacion
const mapaRutas = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    // subrutas o rutas hijas: cada element se renderiza en el <Outlet />
    children: [
      // primero hay que anunciar cual es la pagina inicial
      { index: true, element: <Index /> },
      { path: "productos", element: <Productos /> },

      // ⭐ CLASE 18 — la pantalla de administracion.
      //    "admin/productos" es una ruta sola, con una barra adentro: no
      //    hace falta anidar nada para que la URL tenga dos tramos.
      { path: "admin/productos", element: <AdminProductos /> },
      { path: "perfil", element: <Perfil /> },
      { path: "login", element: <Login /> },
      { path: "registro", element: <Registro /> },

      // ⭐ CLASE 19 — el token NO va en la ruta: va en el "?token=..."
      //    Por eso la ruta es fija y no lleva ningun :parametro.
      { path: "olvide-password", element: <OlvideMiPassword /> },
      { path: "reset-password", element: <ResetPassword /> },

      // * -> cualquier URL que no matcheo ninguna ruta cae en el 404
      { path: "*", element: <PaginaError /> },
    ],
  },
]);

// AuthProvider envuelve al router: asi TODAS las rutas acceden al contexto
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={mapaRutas} />
    </AuthProvider>
  </StrictMode>,
);

// =====================================================================
//  ⭐ EL ROUTER: UNA URL POR PANTALLA
//
//  Sin router, la app tendria UNA sola pantalla y un estado decidiendo que
//  mostrar. Funciona, pero:
//
//    · el usuario no puede compartir ni guardar un link a una pantalla
//    · el boton "atras" del navegador no hace nada
//    · recargar te devuelve siempre al principio
//
//  createBrowserRouter arma el mapa, el Layout pone lo que se repite y el
//  <Outlet /> es el agujero donde entra cada pagina.
//
//  🗣️ Mismo patron que el router del otro cuatrimestre. Lo unico que cambia
//     es contra que API pega.
//
//  ---------------------------------------------------------------------
//  ⚠️ EN PRODUCCION HAY QUE CONFIGURAR EL SERVIDOR
//
//  En desarrollo Vite lo resuelve. Pero al hacer deploy, pedir /productos
//  directo da 404: el servidor busca un archivo con ese nombre y hay uno
//  solo, index.html.
//
//  La solucion es decirle al hosting que mande todo a index.html. Se llama
//  fallback de SPA, y es la sorpresa mas clasica del primer deploy con
//  rutas. En Vercel es un vercel.json con un rewrite.
// =====================================================================
