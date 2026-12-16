import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

function Registro() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { registrar, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const exito = await registrar(nombre, email, password);
    if (exito) {
      navigate("/productos");
    }
  };

  return (
    <section className="tarjeta auth">
      <h2>Crear cuenta</h2>

      <form className="formulario-auth" onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="nombre">Nombre</label>
          <input
            type="text"
            id="nombre"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder="Tu nombre"
          />
        </div>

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

        {/* ⚠️ El back pide mayuscula, minuscula, numero y simbolo. Si falta
            alguno manda 400 con `detalles`, y eso es lo que se ve aca. */}
        {error && <p className="error-mensaje">{error}</p>}

        <button type="submit">Registrarme</button>
      </form>

      <p className="auth-link">
        ¿Ya tenes cuenta? <Link to="/login">Inicia sesion</Link>
      </p>
    </section>
  );
}

export default Registro;
