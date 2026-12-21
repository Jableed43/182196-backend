import { useState } from "react";
import { Link } from "react-router-dom";
import usePedirReset from "../hooks/usePedirReset";

function OlvideMiPassword() {
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");

  const { pedirReset, loading, error } = usePedirReset();

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const resultado = await pedirReset(email);
    if (!resultado) return;
    setMensaje(resultado.mensaje);
  };

  return (
    <section className="tarjeta auth">
      <h2>Olvide mi contraseña</h2>

      <form className="formulario-auth" onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            placeholder="demo@utn.edu"
          />
        </div>

        {error && <p className="error-mensaje">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Enviando..." : "Mandame el link"}
        </button>
      </form>

      {/* ⭐ El mismo mensaje exista o no el email. Lo decide el back. */}
      {mensaje && <p className="aviso">{mensaje}</p>}

      <p className="auth-link">
        <Link to="/login">Volver a iniciar sesion</Link>
      </p>
    </section>
  );
}

export default OlvideMiPassword;
