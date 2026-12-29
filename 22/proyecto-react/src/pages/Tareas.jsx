// Responsabilidades del componente:
// 1- Mostrar las tareas
// 2- Crear-modificar las tareas
// 3- Alojar la ejecucion de los hooks de tareas

import useFetchTareas from "../hooks/tareas/useFetchTareas";
import useCrearTarea from "../hooks/tareas/useCrearTarea";
import useCompletarTarea from "../hooks/tareas/useCompletarTarea";
import useRealtimeTareas from "../hooks/tareas/useRealtimeTareas";
import { useState } from "react";

function Tareas() {
  const { error, loading, setTareas, tareas } = useFetchTareas();
  const { crearTarea, error: errorCrear, loading: creando } = useCrearTarea();
  const { completarTarea, error: errorCompletar } = useCompletarTarea();

  // una sola linea, no retorna nada -> se subscribe al canal y corrige la lista solo cuando la base avisa
    useRealtimeTareas(setTareas)

  const [task, setTask] = useState("");

  const guardar = async (evento) => {
    evento.preventDefault();

    const nueva = await crearTarea(task);
    if (!nueva) return;

    // formateando tarea a vacia
    setTask("");
  };

  const completar = async (tarea) => {
    await completarTarea(tarea.id);
  };

  // Early return
  if (loading) return <p className="aviso">Cargando tareas...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h2>Tareas del local</h2>

      <p className="aviso">
        Abri esta pantalla en dos pestañas y escribi en una.
      </p>

      <form onSubmit={guardar} className="formulario">
        <h3>Nueva tarea</h3>

        <label>
          Tarea
          <input
            value={task}
            onChange={(evento) => setTask(evento.target.value)}
          />
        </label>

        {errorCrear && <p className="error">{errorCrear}</p>}

        <div className="botones">
          <button type="submit" disabled={creando}>
            {creando ? "Guardando..." : "Agregar"}
          </button>
        </div>
      </form>

      {errorCompletar && <p className="error">{errorCompletar}</p>}

    {/* Empty state */}
      {tareas.length === 0 && <p className="aviso">Todavia no hay tareas.</p>}

      <ul className="lista">
        {tareas.map((tarea) => (
          <li key={tarea.id} className="fila">
            <span>
              {tarea.task}
              {tarea.completada && " ✅"}
            </span>

            <span className="botones">
              {!tarea.completada && (
                <button onClick={() => completar(tarea)}>Completar</button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Tareas;
