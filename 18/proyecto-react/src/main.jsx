import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import ResetPassword from './components/ResetPassword.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* ⭐ CLASE 18 — hacen falta rutas porque el link del mail entra
        por una URL distinta de la de la app. */}
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

// =====================================================================
//  ⭐ POR QUE RECIEN AHORA APARECE EL ROUTER
//
//  Hasta la clase pasada la app tenía UNA sola pantalla: el estado
//  decidía si mostrar el login o el panel. No hacía falta ninguna URL.
//
//  Hoy sí, y por un motivo concreto: **el usuario entra desde afuera.**
//  Hace click en un link de su correo y cae directo en
//  `/reset-password?token=...`. Eso no es navegación interna: es una
//  dirección que tiene que existir.
//
//  🗣️ El router no apareció porque la app creció. Apareció porque hay
//     una puerta de entrada nueva.
//
//  ---------------------------------------------------------------------
//  ⚠️ EN PRODUCCION HAY QUE CONFIGURAR EL SERVIDOR
//
//  En desarrollo Vite ya lo resuelve. Pero al hacer deploy, pedir
//  `/reset-password` directo da **404**: el servidor busca un archivo
//  con ese nombre y hay uno solo, `index.html`.
//
//  La solución es decirle al hosting que mande todo a `index.html`. Se
//  llama *fallback de SPA*, y es la sorpresa más clásica del primer
//  deploy con rutas.
// =====================================================================
