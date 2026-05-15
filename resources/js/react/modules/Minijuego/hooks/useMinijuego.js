// TipoActividad/hooks/useTiposActividades.js
import { useEffect, useState } from "react";
import { getMinijuego } from "../services/minijuego.service";

export const useMinijuego = () => {
    const [minijuego, setMinijuego] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            try {
                const data = await getMinijuego();
                setMinijuego(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetch();
    }, []);

    return { minijuego, loading };
};