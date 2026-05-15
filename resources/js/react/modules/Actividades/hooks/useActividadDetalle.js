import { useCallback, useEffect, useState } from "react";
import { getActividadPorCodigo } from "../services/actividad.service";

export const useActividadDetalle = (codigoActividad) => {
    const [actividad, setActividad] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchActividad = useCallback(async () => {
        if (!codigoActividad) return;

        setLoading(true);
        setError(null);

        try {
            const data = await getActividadPorCodigo(codigoActividad);
            setActividad(data);
        } catch (err) {
            setError(err?.response?.data?.message ?? err.message ?? "Error al cargar actividad");
        } finally {
            setLoading(false);
        }
    }, [codigoActividad]);

    useEffect(() => {
        fetchActividad();
    }, [fetchActividad]);

    return {
        actividad,
        loading,
        error,
        refetch: fetchActividad,
    };
};