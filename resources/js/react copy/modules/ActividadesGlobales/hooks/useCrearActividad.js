import { useState } from "react";
import { crearActividad } from "../services/actividad.service";
import { adaptCrearActividadPayload } from "../services/adapters/adaptCrearActividadPayload";
 
export const useCrearActividad = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const guardarActividad = async (formPayload) => {
        setLoading(true);
        setError(null);
        try {
            const payload = adaptCrearActividadPayload(formPayload);
            return await crearActividad(payload);
        } catch (err) {
            const msg =
                err?.response?.data?.message ??
                err.message ??
                "Error al guardar";
            setError(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { guardarActividad, loading, error };
};
