import apiClient from "./apiClient";

export const buscarMateriasEstudianteApi = async (query) => {
    const { data } = await apiClient.get("/materiaEstudiantes", {
        params: { search: query, per_page: 5 },
    });
    return data?.data?.items ?? [];
};

export const buscarMateriasDocenteApi = async (query) => {
    const { data } = await apiClient.get("/materiaHabilitadas", {
        params: { search: query, per_page: 5 },
    });
    return data?.data?.items ?? [];
};

// Actividades globales (sin materia asignada)
export const buscarActividadesApi = async (query) => {
    const { data } = await apiClient.get("/actividades/sinMateria", {
        params: { search: query, per_page: 5 },
    });
    return data?.data?.items ?? [];
};

// Actividades filtradas por materia del usuario autenticado
export const buscarActividadesAllApi = async (query) => {
    const { data } = await apiClient.get("/actividades", {
        params: { search: query, per_page: 5 },
    });
    return data?.data?.items ?? [];
};
