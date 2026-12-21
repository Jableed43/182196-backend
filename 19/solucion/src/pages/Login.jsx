import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  // Un useState por campo. Cada input muestra su estado (value) y pide
  // cambiarlo (onChange): eso es un formulario controlado.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const exito = await login(email, password);
    if (exito) {
      navigate("/productos");
    }
  };

  return (
    <section className="tarjeta auth">
      <h2>Iniciar sesion</h2>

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

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            placeholder="Secreta123!"
          />
        </div>

        {error && <p className="error-mensaje">{error}</p>}

        <button type="submit">Entrar</button>
      </form>

      <p className="auth-link">
        ¿No tenes cuenta? <Link to="/registro">Registrate</Link>
      </p>

      {/* ⭐ CLASE 19 */}
      <p className="auth-link">
        <Link to="/olvide-password">Olvide mi contraseña</Link>
      </p>
    </section>
  );
}

export default Login;
