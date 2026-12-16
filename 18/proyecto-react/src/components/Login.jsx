import { useState } from "react";
import { api, guardarTokens } from "../api";

// Componente de FORMULARIO: pide los datos, llama a la API y avisa
// para arriba con `alEntrar`. No guarda el usuario: eso es de App.
function Login({ alEntrar }) {
  const [email, setEmail] = useState("ana@gmail.com");
  const [password, setPassword] = useState("Secreta123");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault(); // ⚠️ sin esto el form recarga la página
    setError(null);
    setEnviando(true);

    try {
      const datos = await api.post("/auth/login", { email, password });

      guardarTokens(datos); // ⭐ los DOS tokens
      alEntrar(datos.usuario);
    } catch (e) {
      setError(e.message); // ⭐ el mensaje lo escribió el backend
    } finally {
      setEnviando(false); // ⭐ también si falló
    }
  };

  return (
    <form onSubmit={enviar} className="caja">
      <h2>Iniciar sesión</h2>

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="email"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder="contraseña"
      />

      <button type="submit" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>

      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default Login;

// =====================================================================
//  ⚠️ LOS TRES OLVIDOS CLASICOS
//
//  1. `evento.preventDefault()` — sin eso el formulario recarga la
//     página, se pierde el estado, y parece que "no hace nada".
//
//  2. `disabled={enviando}` — sin eso tocan Entrar tres veces y mandás
//     tres logins. Con la rotación de refresh tokens, tres sesiones.
//
//  3. El `finally` — si sólo ponías setEnviando(false) en el try, un
//     login fallido deja el botón deshabilitado para siempre.
// =====================================================================
