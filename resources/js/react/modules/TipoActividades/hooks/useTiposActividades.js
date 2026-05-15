// TipoActividad/hooks/useTiposActividades.js
import { useEffect, useState } from "react";
import { getTiposActividades } from "../services/tipoActividad.service";

export const useTiposActividades = () => {
    const [tipos, setTipos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            try {
                const data = await getTiposActividades();
                setTipos(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetch();
    }, []);

    return { tipos, loading };
};