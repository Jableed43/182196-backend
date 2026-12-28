import { useEffect, useState } from "react";
import { supabase } from "../../config/supabase";

// SELECT * FROM todos ORDER BY id
//
// ⚠️ Fijate que NO hay fetch y NO hay URL_API. Esta pantalla no pasa
//    por tu Express: le habla a la base directo.
function useFetchTareas() {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("id");

      if (error) {
        setError(error.message || "No se pudo leer la tabla todos");
      } else {
        setTareas(data);
      }

      setLoading(false);
    };

    cargar();
  }, []);

  return { tareas, setTareas, loading, error };
}

export default useFetchTareas;
