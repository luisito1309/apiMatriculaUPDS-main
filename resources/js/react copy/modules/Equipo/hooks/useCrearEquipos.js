import { useState } from "react";
import { crearEquiposActividad } from "../services/equipo.service";

export const useCrearEquipos = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [equiposData, setEquiposData] = useState(null);

    const crearEquipos = async (codigoActividad) => {
        setLoading(true);
        setError(null);

        try {
            const data = await crearEquiposActividad(codigoActividad);

            setEquiposData(data);

            return data;
        } catch (err) {
            const msg =
                err?.response?.data?.message ??
                err.message ??
                "Error al crear equipos";

            setError(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        crearEquipos,
        equiposData,
        loading,
        error,
    };
};