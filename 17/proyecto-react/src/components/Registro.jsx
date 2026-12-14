import { useState } from "react";
import { api, guardarTokens } from "../api";

// ⭐ BLOQUE 2 DEL APUNTE — el formulario controlado
//
// "Controlado" quiere decir que el valor del input NO lo guarda el
// navegador: lo guarda React. El input muestra lo que dice el estado,
// y el estado cambia porque el input avisa. Un solo lugar manda.
//
//        value={...}  ──►  el input MUESTRA el estado
//        onChange     ──►  el input PIDE cambiar el estado
//
// Acá va con UN objeto de estado para los tres campos, en vez de tres
// useState. Es el patrón que escala cuando el form crece.
function Registro({ alEntrar }) {
  const [form, setForm] = useState({ nombre: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // ⭐ UN SOLO handler para los tres inputs. La clave es el `name` del
  //    input, que tiene que coincidir con la clave del objeto.
  const cambiar = (evento) => {
    const { name, value } = evento.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    //                       └── ⚠️ sin el spread, pisás los otros campos
  };

  const enviar = async (evento) => {
    evento.preventDefault(); // ⚠️ sin esto el form recarga la página
    setError(null);
    setEnviando(true);

    try {
      const datos = await api.post("/auth/registro", form);

      guardarTokens(datos); // el registro ya devuelve los dos tokens
      alEntrar(datos.usuario);
    } catch (e) {
      setError(e.message); // ⭐ el mensaje lo escribió el backend
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="caja">
      <h2>Crear cuenta</h2>

      <input
        name="nombre"
        value={form.nombre}
        onChange={cambiar}
        placeholder="nombre"
      />
      <input
        name="email"
        value={form.email}
        onChange={cambiar}
        placeholder="email"
      />
      <input
        name="password"
        value={form.password}
        onChange={cambiar}
        type="password"
        placeholder="contraseña"
      />

      <button type="submit" disabled={enviando}>
        {enviando ? "Creando…" : "Crear cuenta"}
      </button>

      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default Registro;

// =====================================================================
//  ⭐ LA DEMO DE "CONTROLADO" QUE HAY QUE HACER EN VIVO
//
//  Borrá el `onChange` de un input y escribí: **no pasa nada**. La
//  tecla llega, pero el estado no cambia, así que React vuelve a pintar
//  el mismo `value` de antes.
//
//  No está "roto": está haciendo exactamente lo que le pediste. El
//  input es un espejo del estado, y vos le sacaste la forma de cambiarlo.
//
//  🗣️ Ahí se entiende por qué los dos atributos van siempre juntos.
//
//  ---------------------------------------------------------------------
//  ⚠️ LOS DOS ERRORES DEL HANDLER UNICO
//
//  1. Falta el `name` en el input → `evento.target.name` es `""` y
//     terminás guardando una clave vacía. El campo nunca se llena y no
//     hay ningún error en consola.
//
//  2. Falta el spread: `setForm({ [name]: value })` reemplaza el objeto
//     entero. Escribís el email y se borra el nombre.
//
//  ---------------------------------------------------------------------
//  ⚠️ `value={form.nombre}` CON `form.nombre` UNDEFINED
//
//  Si el estado inicial no trae la clave, React avisa en consola que el
//  input pasó de NO CONTROLADO a controlado. Por eso el useState inicia
//  con los tres campos en `""`, no con `{}`.
//
//  ---------------------------------------------------------------------
//  ⭐ Y LO QUE VALIDA DE VERDAD SIGUE SIENDO EL BACKEND
//
//  Si mandás una contraseña floja, el `400` lo tira express-validator
//  de la Clase 14 y el mensaje lo escribió tu API. El front lo único
//  que hace es mostrarlo.
//
//  **El front esconde, el back prohíbe.**
// =====================================================================
