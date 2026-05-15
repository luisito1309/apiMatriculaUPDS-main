import { useCallback, useEffect, useState } from "react";
import { getActividadesByMateria } from "../services/actividad.service";

const INITIAL_FILTROS = { search: "" };

export const useActividadesByMateria = (codigoMateria) => {
    const [materia, setMateria] = useState(null);
    const [actividades, setActividades] = useState([]);
    const [filtros, setFiltros] = useState(INITIAL_FILTROS);
    const [pagination, setPagination] = useState({
        currentPage: 1, lastPage: 1, total: 0, perPage: 10,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchActividades = useCallback(async (page = 1) => {
        if (!codigoMateria) return;
        setLoading(true);
        setError(null);
        try {
            const filtrosActivos = Object.fromEntries(
                Object.entries(filtros).filter(([_, v]) => v !== "" && v !== null)
            );

            const { materia, items, currentPage, lastPage, total, perPage } =
                await getActividadesByMateria(codigoMateria, filtrosActivos, page);

            setMateria(materia);
            setActividades(items);
            setPagination({ currentPage, lastPage, total, perPage });
        } catch (err) {
            setError(err?.response?.data?.message ?? err.message ?? "Error al cargar actividades");
        } finally {
            setLoading(false);
        }
    }, [codigoMateria, filtros]);

    useEffect(() => {
        fetchActividades(1);
    }, [fetchActividades]);

    const handleFiltroChange = (key, value) => {
        setFiltros((prev) => ({ ...prev, [key]: value }));
    };

    const goToPage = (page) => fetchActividades(page);

    return {
        materia,
        actividades,
        pagination,
        loading,
        error,
        filtros,
        handleFiltroChange,
        goToPage,
        refetch: () => fetchActividades(pagination.currentPage),
    };
};