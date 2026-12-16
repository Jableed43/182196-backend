import { useState } from "react";
import { api } from "../api";

// ⭐ BLOQUE 1 — el formulario que PIDE el reset
//
// Formulario controlado de la clase 17, con un solo campo. Lo nuevo no
// es el formulario: es lo que pasa cuando responde.
function OlvidePassword({ alVolver }) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);

    // ⭐ Ni try/catch con mensaje de error distinto: pase lo que pase,
    //    el usuario ve lo mismo.
    await api.post("/auth/olvide-password", { email }).catch(() => {});

    setEnviando(false);
    setEnviado(true);
  };

  // ⭐ El mensaje es el MISMO exista o no el email.
  if (enviado) {
    return (
      <div className="caja">
        <h2>Revisá tu correo</h2>
        <p>Si ese email existe, te llega un link para cambiar la contraseña.</p>
        <button className="enlace" onClick={alVolver}>
          Volver
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="caja">
      <h2>Olvidé mi contraseña</h2>

      <input
        name="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="email"
      />

      <button type="submit" disabled={enviando}>
        {enviando ? "Enviando…" : "Recuperar contraseña"}
      </button>

      <button type="button" className="enlace" onClick={alVolver}>
        Volver
      </button>
    </form>
  );
}

export default OlvidePassword;

// =====================================================================
//  ⭐⭐ EL MENSAJE ES EL MISMO EXISTA O NO EL EMAIL
//
//  Es la decisión de diseño de todo el bloque, y es la misma de la
//  clase 15 con el login:
//
//    "Si ese email existe, te llega un link"   ← siempre esto
//    "Ese email no está registrado"            ← ❌ nunca esto
//
//  Si el mensaje cambiara, este formulario se convierte en una máquina
//  de averiguar quién tiene cuenta: metés mil emails y mirás cuál
//  contesta distinto.
//
//  🗣️ Y fijate que ni siquiera hay un `catch` que muestre otra cosa.
//     No es que escondemos el error: es que no hay nada que mostrar.
//
//  ---------------------------------------------------------------------
//  ⚠️ DEMO: PROBALO CON UN EMAIL INVENTADO
//
//  Recibís el mismo mensaje, con el mismo tiempo de espera. Y en la
//  consola del servidor **no aparece ningún mail**, porque no se mandó.
//
//  Las dos cosas a la vez son el bloque entero: el usuario no se entera,
//  vos sí.
// =====================================================================
