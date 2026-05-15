import { useEffect, useState } from "react";
import { getEquiposByActividad } from "../services/equipo.service";

export const useEquipoByAcitividad = (codigoActividad) => {
    const [equipos, setEquipos] = useState([]);
    const [totalEquipos, setTotalEquipos] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchEquipos = async () => {
        try {
            setLoading(true);
            const response = await getEquiposByActividad(codigoActividad);

            setEquipos(response.equipos);
            setTotalEquipos(response.totalEquipos);
        } catch (err) {
            console.error(err);
            setError("Error al cargar equipos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (codigoActividad) {
            fetchEquipos();
        }
    }, [codigoActividad]);

    return {
        equipos,
        totalEquipos,
        loading,
        error,
        refresh: fetchEquipos,
    };
};