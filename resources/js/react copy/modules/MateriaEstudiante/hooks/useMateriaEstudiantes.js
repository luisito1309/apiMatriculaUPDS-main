import { useState, useEffect, useCallback } from "react";
import { getMateriaEstudiantes } from "../services/materiaEstudiante.service";

const INITIAL_FILTROS = {
    search: "",
    estadoTexto: "",
};

export const useMateriaEstudiantes = () => {
    const [items, setItems] = useState([]);
    const [filtros, setFiltros] = useState(INITIAL_FILTROS);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
        perPage: 10,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (page = 1) => {
        setLoading(true);
        setError(null);

        try {
            const filtrosActivos = Object.fromEntries(
                Object.entries(filtros).filter(([_, v]) => v !== "" && v !== null)
            );

            const {
                items,
                currentPage,
                lastPage,
                total,
                perPage,
            } = await getMateriaEstudiantes(filtrosActivos, page);

            setItems(items);
            setPagination({ currentPage, lastPage, total, perPage });
        } catch (err) {
            setError(
                err?.response?.data?.message ??
                err.message ??
                "Error al cargar materias"
            );
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => {
        fetchData(1);
    }, [fetchData]);

    const handleFiltroChange = (key, value) => {
        setFiltros((prev) => ({ ...prev, [key]: value }));
    };

    const goToPage = (page) => fetchData(page);

    return {
        items,
        pagination,
        loading,
        error,
        filtros,
        handleFiltroChange,
        goToPage,
        refetch: () => fetchData(pagination.currentPage),
    };
};