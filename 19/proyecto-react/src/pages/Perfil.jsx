import { Link } from "react-router-dom";
import useFetchPerfil from "../hooks/useFetchPerfil";

// Pantalla protegida: pide /auth/perfil, que exige el header Authorization.
function Perfil() {
  const { perfil, loading, error } = useFetchPerfil();

  if (loading) return <p className="cargando">Cargando perfil...</p>;

  if (error)
    return (
      <section className="tarjeta">
        <p className="error-mensaje">{error}</p>
        <Link to="/login">Iniciar sesion</Link>
      </section>
    );

  return (
    <section className="tarjeta perfil">
      <h2>Mi perfil</h2>
      <p>Email: {perfil.email}</p>
      <p>Rol: {perfil.rol}</p>
    </section>
  );
}

export default Perfil;
