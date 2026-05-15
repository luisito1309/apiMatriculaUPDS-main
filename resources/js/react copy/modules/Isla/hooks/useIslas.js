import { useEffect, useState } from "react";
import { getIslas } from "../services/isla.service";

export const useIslas = () => {
    const [islas, setIslas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchIslas = async () => {
        try {
            setLoading(true);
            const data = await getIslas();
            setIslas(data);
        } catch (err) {
            console.error(err);
            setError("Error al cargar islas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIslas();
    }, []);

    return {
        islas,
        loading,
        error,
        refresh: fetchIslas,
    };
};