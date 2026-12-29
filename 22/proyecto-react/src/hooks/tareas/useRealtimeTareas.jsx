import { useEffect } from "react";
import { supabase } from "../../config/supabase";

function useRealtimeTareas(setTareas) {

    useEffect(() => {

        const canal = supabase
        // el channel lo definis vos desde el cliente
        // despues lo podes escuchar en tiempo real desde realtime en supabase
            .channel("todos-changes")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "todos" },
                (payload) => {
                    console.log("Cambio detectado", payload)

                    // ACÁ manejamos el refresh por "cambio detectado" payload.eventType

                    // insert
                    if (payload.eventType === "INSERT") {
                        setTareas((tareas) => [...tareas, payload.new] )
                    }

                    // update
                    if (payload.eventType === "UPDATE") {
                        setTareas((tareas) => 
                        tareas.map((tarea) => (tarea.id === payload.new.id ? payload.new : tarea ))
                        )
                    }
                    // delete  
                    // deja en la lista de tareas los id's que no coinciden con payload.old.id, que seria el que borramos
                    // crea una lista nueva sin el id que borraste
                    if (payload.eventType === "DELETE") {
                        setTareas((tareas) => tareas.filter((tarea) => tarea.id !== payload.old.id ) )
                    }
                }
            )
            .subscribe()




        //falta cerrar la conexion
        return () => supabase.removeChannel(canal)
    }, [setTareas])

}

export default useRealtimeTareas;