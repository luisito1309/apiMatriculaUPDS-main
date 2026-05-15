import { useState, useEffect, useCallback } from "react";
import { getRankingActividad } from "../services/actividad.service";

export const useRankingActividad = (codigoActividad) => {
    const [ranking, setRanking] = useState([]);
    const [top3, setTop3] = useState([]); // 🔥 NUEVO

    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
        perPage: 10,
    });
 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchRanking = useCallback(async (page = 1) => {
        console.log("codigoActividad:", codigoActividad);
        if (!codigoActividad) return;

        setLoading(true);
        setError(null);

        try {
            const {
                top3: top3Data,
                items,
                currentPage,
                lastPage,
                total,
                perPage
            } = await getRankingActividad(codigoActividad, page);

            setTop3(top3Data); // 🔥 NUEVO
            setRanking(items);

            setPagination({ currentPage, lastPage, total, perPage });

        } catch (err) {
            setError(err?.response?.data?.message ?? err.message ?? "Error al cargar ranking");
        } finally {
            setLoading(false);
        }
    }, [codigoActividad]);

    useEffect(() => {
        fetchRanking(1);
    }, [fetchRanking]);

    const goToPage = (page) => fetchRanking(page);

    return {
        ranking,
        top3, // 🔥 NUEVO
        pagination,
        loading,
        error,
        goToPage,
        refetch: () => fetchRanking(pagination.currentPage),
    };
};