import { useState } from "react";
import { configurarEquipoAPI } from "../services/equipo.service";
import { adaptEquipo } from "../services/adapters/equipoAdapter";

export const useConfigurarEquipo = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const configurarEquipo = async (codigoEquipo, payload) => {
        try {
            setLoading(true);
            setError(null);

            const response = await configurarEquipoAPI(codigoEquipo, payload);

            return adaptEquipo(response); // 🔥 ya devuelves limpio
        } catch (err) {
            console.error("Error al configurar equipo:", err);
            setError(err?.response?.data?.message || "Error al actualizar equipo");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        configurarEquipo,
        loading,
        error,
    };
};