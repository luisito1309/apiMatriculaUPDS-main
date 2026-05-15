import { useState, useEffect, useCallback } from "react";
import { getMateriaHabilitadas } from "../services/materiaHabilitada.service";

const INITIAL_FILTROS = {
    search: "",
    estadoTexto: "",
};

export const useMateriaHabilitada = () => {
    const [materias, setMaterias] = useState([]);
    const [filtros, setFiltros] = useState(INITIAL_FILTROS);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
        perPage: 10,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchMaterias = useCallback(async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const filtrosActivos = Object.fromEntries(
                Object.entries(filtros).filter(([_, v]) => v !== "" && v !== null)
            );

            const { items, currentPage, lastPage, total, perPage } =
                await getMateriaHabilitadas(filtrosActivos, page);

            setMaterias(items);
            setPagination({ currentPage, lastPage, total, perPage });
        } catch (err) {
             
            console.error("❌ Error completo:", err);           // objeto entero
            console.error("❌ err.message:", err.message);      // mensaje JS
            console.error("❌ err.response:", err?.response);   // respuesta HTTP si existe
            setError(err?.response?.data?.message ?? err.message ?? "Error al cargar las materias");
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => {
        fetchMaterias(1);
    }, [fetchMaterias]);

    const handleFiltroChange = (key, value) => {
        setFiltros((prev) => ({ ...prev, [key]: value }));
    };

    const resetFiltros = () => setFiltros(INITIAL_FILTROS);

    const goToPage = (page) => fetchMaterias(page);

    return {
        materias,
        pagination,
        loading,
        error,
        filtros,
        handleFiltroChange,
        resetFiltros,
        goToPage,
        refetch: () => fetchMaterias(pagination.currentPage),
    };
};