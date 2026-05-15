import { useState } from "react";

export const useCrudForm = (service) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const run = async (operation) => {
        setLoading(true);
        setError(null);
        try {
            return await operation();
        } catch (err) {
            setError(err.response?.data?.message ?? "Error en la operación");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        store: (form) => run(() => service.store(form)),
        update: (id, form) => run(() => service.update(id, form)),
        destroy: (id) => run(() => service.destroy(id)),
        show: (id) => run(() => service.show(id)),
        loading,
        error,
    };
};
