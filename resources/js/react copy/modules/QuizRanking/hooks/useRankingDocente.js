// modules/QuizRanking/hooks/useRankingDocente.js
import { useEffect, useState } from "react";
import { createEcho } from "../../../service/echo";
import apiClient from "../../../service/apiClient";

export const useRankingDocente = (codigoActividad) => {
    const [ranking, setRanking] = useState([]);
    const [idActividad, setIdActividad] = useState(null);
    const [loading, setLoading] = useState(true);

    // Cargar ranking inicial
    useEffect(() => {
        const fetchRanking = async () => {
            try {
                const res = await apiClient.get(
                    `/quiz-ranking/${codigoActividad}`,
                );
                const data = res.data.data;
                setIdActividad(data.idActividad);
            } catch {
                console.error("Error al cargar ranking");
            } finally {
                setLoading(false);
            }
        };
        fetchRanking();
    }, [codigoActividad]);

    // Escuchar evento de ranking actualizado
    useEffect(() => {
        if (!idActividad) return;

        const token = localStorage.getItem("token");
        const echo = createEcho(token);

        echo.join(`ranking.${idActividad}`)
            .here(() => {})
            .joining(() => {})
            .leaving(() => {})
            .listen(".ranking.actualizado", (data) => {
                setRanking(data.ranking ?? []);
            });

        return () => echo.leave(`ranking.${idActividad}`);
    }, [idActividad]);

    // Top 3 para el podio
    const podio = ranking.slice(0, 3);
    const resto = ranking.slice(3);

    return { ranking, podio, resto, loading };
};
