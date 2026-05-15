import { useState } from "react";
import { entrarSalaActividad } from "../services/actividad.service";
import { adaptEntradaSala } from "../services/adapters/actividadSala.adapter";

export const useEntrarSalaActividad = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const entrarSala = async (codigoActividad) => {
        setLoading(true);
        setError(null);

        try {
            const data = await entrarSalaActividad(codigoActividad);
            return adaptEntradaSala(data);
        } catch (err) {
            const msg =
                err?.response?.data?.message ??
                err.message ??
                "Error al entrar a la sala";

            setError(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        entrarSala,
        loading,
        error,
    };
};