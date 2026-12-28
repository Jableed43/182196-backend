import { useEffect } from "react";
import { supabase } from "../../config/supabase";

// =====================================================================
//  ⭐ EL HOOK DE LA CLASE
// =====================================================================
//  No pide datos. No devuelve datos. Se queda escuchando y, cuando la
//  base avisa que algo cambio, corrige la lista que ya esta en pantalla.
//
//  Por eso recibe setTareas: la lista no es suya, es de useFetchTareas.
// =====================================================================

function useRealtimeTareas(setTareas) {
  useEffect(() => {
    const canal = supabase
      .channel("todos-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "todos" },
        (payload) => {
          console.log("Cambio detectado:", payload);

          if (payload.eventType === "INSERT") {
            setTareas((tareas) => [...tareas, payload.new]);
          }

          if (payload.eventType === "UPDATE") {
            setTareas((tareas) =>
              tareas.map((t) => (t.id === payload.new.id ? payload.new : t)),
            );
          }

          if (payload.eventType === "DELETE") {
            setTareas((tareas) => tareas.filter((t) => t.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    // Al salir de la pantalla hay que cerrar la conexion. Si no, queda
    // abierta y cada vez que vuelvas se abre otra.
    return () => supabase.removeChannel(canal);
  }, [setTareas]);
}

export default useRealtimeTareas;

// =====================================================================
//  ⚠️ EL setTareas((tareas) => ...) NO ES CAPRICHO
//
//  Este callback se escribio UNA vez, cuando se abrio el canal, y
//  quedo con la lista de ese momento adentro. Si escribieras
//  setTareas([...tareas, payload.new]) usarias esa lista vieja y
//  perderias todo lo que paso despues.
//
//  La forma con funcion le pide a React la lista de AHORA.
// =====================================================================
