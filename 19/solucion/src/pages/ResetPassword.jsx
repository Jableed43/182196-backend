import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useResetearPassword from "../hooks/useResetearPassword";

function ResetPassword() {
  // ⭐ LO NUEVO DE HOY.
  //    El link del email es /reset-password?token=abc123
  //    useSearchParams lee esa parte de la URL, la que va despues del "?".
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [listo, setListo] = useState(false);

  const { resetearPassword, loading, error } = useResetearPassword();

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const resultado = await resetearPassword(token, password);
    if (!resultado) return;
    setListo(true);
  };

  // ⚠️ Si alguien entra a /reset-password escribiendo la URL a mano, no
  //    hay token y .get() devuelve null. Este if va DESPUES de los hooks.
  if (!token) {
    return (
      <section className="tarjeta auth">
        <h2>Link invalido</h2>
        <p className="aviso">Entra desde el link que te llego por mail.</p>
        <p className="auth-link">
          <Link to="/olvide-password">Pedir uno nuevo</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="tarjeta auth">
      <h2>Nueva contraseña</h2>

      <form className="formulario-auth" onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="password">Contraseña nueva</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            placeholder="Secreta123!"
          />
        </div>

        {error && <p className="error-mensaje">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Cambiando..." : "Cambiar contraseña"}
        </button>
      </form>

      {listo && (
        <p className="aviso">
          Listo. <Link to="/login">Inicia sesion</Link> con la nueva.
        </p>
      )}
    </section>
  );
}

export default ResetPassword;
