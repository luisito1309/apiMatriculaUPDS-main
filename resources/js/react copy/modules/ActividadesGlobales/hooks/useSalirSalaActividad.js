// useSalirSalaActividad.js
import { useState } from "react";
import { salirSalaActividad } from "../services/actividad.service";

export const useSalirSalaActividad = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const salirSala = async (codigoActividad) => {
        setLoading(true);
        setError(null);
        try {
            await salirSalaActividad(codigoActividad);
        } catch (err) {
            const msg =
                err?.response?.data?.message ??
                err.message ??
                "Error al salir de la sala";
            setError(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { salirSala, loading, error };
};