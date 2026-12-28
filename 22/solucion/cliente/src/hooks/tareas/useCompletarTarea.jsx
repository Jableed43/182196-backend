import { useState } from "react";
import { supabase } from "../../config/supabase";

// UPDATE todos SET completada = true WHERE id = ...
function useCompletarTarea() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const completarTarea = async (id) => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("todos")
      .update({ completada: true })
      .eq("id", id)
      .select()
      .single();

    setLoading(false);

    if (error) {
      setError(error.message || "No se pudo completar la tarea");
      return null;
    }

    return data;
  };

  return { completarTarea, loading, error };
}

export default useCompletarTarea;
