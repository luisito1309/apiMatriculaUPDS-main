import api from "./apiClient";

export const createCrudService = (endpoint, adapter) => ({
    index: async (params = {}) => {
        const { data } = await api.get(endpoint, { params });
        if (data.data?.items && data.data?.pagination) {
            return {
                items: adapter.toCollection(data.data.items),
                pagination: data.data.pagination,
            };
        }
        return { items: adapter.toCollection(data.data), pagination: null };
    },
    show: async (id) => {
        const { data } = await api.get(`${endpoint}/${id}`);
        return adapter.toModel(data.data);
    },
    store: async (form) => {
        const { data } = await api.post(endpoint, adapter.toPayload(form));
        return adapter.toModel(data.data);
    },
    update: async (id, form) => {
        const { data } = await api.put(
            `${endpoint}/${id}`,
            adapter.toPayload(form),
        );
        return adapter.toModel(data.data);
    },
    destroy: async (id) => {
        const { data } = await api.delete(`${endpoint}/${id}`);
        return data;
    },
});
