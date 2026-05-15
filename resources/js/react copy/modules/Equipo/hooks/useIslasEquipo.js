import { useEffect, useState } from "react";
import { getIslasEquipo } from "../services/equipo.service";
import { adaptIslasEquipoResponse } from "../services/adapters/adaptIslaEquipo";

export const useIslasEquipo = (codigoActividad) => {
    const [data, setData] = useState(null);
    const [equipos, setEquipos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchEquipos = async () => {
        try {
            setLoading(true);
            const response = await getIslasEquipo(codigoActividad);
            const adapted = adaptIslasEquipoResponse(response); // ✅
            setData(adapted);
            setEquipos(adapted.equipos);
        } catch (err) {
            console.error(err);
            setError("Error al obtener equipos con islas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (codigoActividad) fetchEquipos();
    }, [codigoActividad]);

    return { data, equipos, loading, error, refresh: fetchEquipos };
};