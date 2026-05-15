import { useEffect, useState } from "react";
import { getCartas } from "../services/carta.service";

export const useCartas = () => {
    const [cartas, setCartas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCartas = async () => {
        try {
            setLoading(true);
            const data = await getCartas();
            setCartas(data);
        } catch (err) {
            console.error(err);
            setError("Error al cargar cartas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCartas();
    }, []);

    return {
        cartas,
        loading,
        error,
        refresh: fetchCartas,
    };
};