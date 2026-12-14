// =====================================================================
//  Mostrar algo solo si hay sesion
// =====================================================================

import { useState, useEffect } from "react";
import { api, hayToken, borrarTokens } from "./api.js";


// ---------------------------------------------------------------------
//  1. Averiguar quien esta logueado, al abrir la pagina
// ---------------------------------------------------------------------

export function useUsuario() {

    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(hayToken());

    useEffect(() => {

        if (!hayToken()) return;          // ⭐ ni te gastes en preguntar

        api.get("/auth/perfil")
            .then((datos) => setUsuario(datos.usuario))
            .catch(() => borrarTokens())  // el token ya no sirve
            .finally(() => setCargando(false));

    }, []);

    return { usuario, setUsuario, cargando };
}


// ---------------------------------------------------------------------
//  2. Usarlo
// ---------------------------------------------------------------------

export function App() {

    const { usuario, cargando } = useUsuario();

    // ⚠️ Este `if` es obligatorio. Sin el, durante el primer instante
    //    `usuario` es null y le mostras el login a alguien que YA esta
    //    logueado. Es el "parpadeo del login".
    if (cargando) return <p>Cargando...</p>;

    if (!usuario) return <Login />;

    return (
        <>
            <p>Hola, {usuario.nombre}</p>

            {/* ⭐ esconder por rol es COMODIDAD, no seguridad */}
            {usuario.rol === "admin" && <BotonBorrar />}
        </>
    );
}


// =====================================================================
//  ⚠️⚠️ ESCONDER UN BOTON NO ES PROTEGER NADA
//
//      {usuario.rol === "admin" && <BotonBorrar />}
//
//  Eso NO protege la ruta. Cualquiera puede:
//
//    · abrir las herramientas del navegador y cambiar el estado
//    · mandar el pedido desde Postman y saltearse el front entero
//
//  **El front esconde. El back prohibe.** Las dos cosas, siempre:
//
//      router.delete("/:id", proteger, exigirRol("admin"), ...)   ← ESTA es la proteccion
//      {usuario.rol === "admin" && <BotonBorrar />}               ← esto es cortesia
//
//  🗣️ Si de toda la clase te acordas de una sola cosa, que sea esta.
//
//  ---------------------------------------------------------------------
//  ⚠️ EL ROL VIAJA DENTRO DEL TOKEN
//
//  Si le cambias el rol a alguien en la base, su token viejo sigue
//  diciendo el rol anterior hasta que vence. En la pantalla vas a seguir
//  viendo el rol viejo aunque el backend ya lo trate distinto.
//
//  Se arregla refrescando el token o volviendo a loguearse. Y es
//  exactamente lo que vimos en la clase 16, ahora visible en pantalla.
// =====================================================================
