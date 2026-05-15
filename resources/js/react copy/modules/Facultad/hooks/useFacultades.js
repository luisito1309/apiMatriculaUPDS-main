import { useState, useEffect } from "react";
import { facultadService } from "../services/facultad.service";

export const useFacultades = () => {
    const [facultades, setFacultades] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let mounted = true;
        setLoading(true);

        facultadService
            .index()
            .then((data) => {
                if (mounted) setFacultades(data);
            })
            .catch((err) => {
                if (mounted)
                    setError(
                        err.response?.data?.message ??
                            "Error al cargar facultades",
                    );
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    return { facultades, loading, error };
};
