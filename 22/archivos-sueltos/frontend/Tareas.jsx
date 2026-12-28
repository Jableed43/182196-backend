import { useState } from "react";

import useFetchTareas from "../hooks/tareas/useFetchTareas";
import useCrearTarea from "../hooks/tareas/useCrearTarea";
import useCompletarTarea from "../hooks/tareas/useCompletarTarea";
import useRealtimeTareas from "../hooks/tareas/useRealtimeTareas";

function Tareas() {
    const { tareas, setTareas, loading, error } = useFetchTareas();

    const { crearTarea, loading: creando, error: errorCrear } = useCrearTarea();
    const { completarTarea, error: errorCompletar } = useCompletarTarea();

    // ⭐ Una sola linea. No devuelve nada: se suscribe y corrige la
    //    lista sola cuando la base avisa.
    useRealtimeTareas(setTareas);

    const [task, setTask] = useState("");

    const guardar = async (evento) => {
        evento.preventDefault();

        const nueva = await crearTarea(task);
        if (!nueva) return;

        // ⭐ Fijate lo que NO hay aca: no hacemos setTareas.
        //    La fila la va a agregar la suscripcion, igual que si la
        //    hubiera creado otra persona.
        setTask("");
    };

    const completar = async (tarea) => {
        await completarTarea(tarea.id);
        // Tampoco aca. Lo mismo.
    };

    // ⚠️ Los early return van DESPUES de todos los hooks.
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


// =====================================================================
//  ⭐ ESTA PANTALLA NO PASA POR TU API
//
//  Las otras tres le pegan a http://localhost:3099/api. Esta le habla
//  a Postgres directo, desde el navegador, con la anon key.
//
//  🗣️ "Entonces, ¿cualquiera puede leer mi tabla?" — Si, salvo que
//     RLS diga que no. Por eso la policy no es un tramite: es LO UNICO
//     que esta protegiendo esos datos.
// =====================================================================
