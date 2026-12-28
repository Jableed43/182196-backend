import { useState } from "react";
import { supabase } from "../../config/supabase";

// INSERT INTO todos (task) VALUES (...)
function useCrearTarea() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const crearTarea = async (task) => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("todos")
      .insert({ task })
      .select()
      .single();

    setLoading(false);

    if (error) {
      setError(error.message || "No se pudo crear la tarea");
      return null;
    }

    return data;
  };

  return { crearTarea, loading, error };
}

export default useCrearTarea;
