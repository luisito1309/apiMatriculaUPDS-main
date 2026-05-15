import { useState, useEffect, useCallback } from "react";

export const useCrudList = (service, initialFilters = {}) => {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [filters, setFilters] = useState(initialFilters);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { items, pagination } = await service.index(filters);
            setItems(items);
            setPagination(pagination);
        } catch (err) {
            setError(err.response?.data?.message ?? "Error al cargar datos");
        } finally {
            setLoading(false);
        }
    }, [filters, service]);

    useEffect(() => {
        fetch();
    }, [fetch]);
    return {
        items,
        pagination,
        filters,
        setFilters,
        loading,
        error,
        refetch: fetch,
    };
};
