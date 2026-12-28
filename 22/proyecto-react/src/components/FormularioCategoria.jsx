import { useEffect, useState } from "react";

// ⭐⭐ EL CONCEPTO NUEVO DE LA CLASE
//
//    Este MISMO formulario sirve para crear y para editar. La diferencia
//    es una sola: si le llega una `categoria`, arranca con ese valor
//    adentro; si le llega null, arranca vacio.
function FormularioCategoria({ categoria, onGuardar, onCancelar, guardando, error }) {
  const [nombre, setNombre] = useState("");

  // ⭐ ACA ESTA TODO EL ASUNTO
  //
  //    El useState de arriba corre UNA sola vez, cuando el componente
  //    nace. Si despues cambia la prop `categoria`, el input no se entera
  //    solo: hay que avisarle.
  //
  //    Por eso el useEffect, con `categoria` en las dependencias: cada
  //    vez que la pagina le pasa otra categoria (o null), el input se
  //    reescribe.
  useEffect(() => {
    setNombre(categoria ? categoria.nombre : "");
  }, [categoria]);

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const salioBien = await onGuardar({ nombre });

    // Si era una categoria nueva y salio bien, vaciamos el formulario.
    // Si estabamos editando, de eso se encarga el useEffect de arriba:
    // la pagina pone `categoria` en null y el input se vacia solo.
    if (salioBien && !categoria) setNombre("");
  };

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <h3>{categoria ? "Editar categoria" : "Nueva categoria"}</h3>

      <label>
        Nombre
        <input
          type="text"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
      </label>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : categoria ? "Guardar cambios" : "Crear"}
        </button>

        {/* Cancelar solo tiene sentido mientras se edita */}
        {categoria && (
          <button type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default FormularioCategoria;

// =====================================================================
//  ⚠️ SI SACAS EL useEffect
//
//  Se ve bien la primera vez que apretas "Editar", pero si apretas
//  "Editar" en OTRA fila sin recargar, el input se queda con el nombre
//  de la primera. Vale la pena romperlo en vivo.
// =====================================================================
