import api from "../../../service/apiClient";
import { adaptActividad, adaptActividadList, adaptMateriaHabilitadaInfo } from "./adapters/actividad.adapter";
import { adaptRankingList } from "./adapters/ranking.adapter";


export const getActividadesByMateria = async (codigoMateria, filtros = {}, page = 1, perPage = 10) => {
    const { data } = await api.get(`/materiaHabilitadas/actividades/${codigoMateria}`, {
        params: { page, per_page: perPage, ...filtros },
    });

    const { materiaOfertada, items, pagination } = data.data;

    return {
        materia: adaptMateriaHabilitadaInfo(materiaOfertada),
        items: adaptActividadList(items),
        currentPage: pagination.current_page,
        lastPage: pagination.total_pages,
        total: pagination.total,
        perPage: pagination.per_page,
    };
};


export const getActividadesSinMateria = async (filtros = {}, page = 1, perPage = 10) => {
    const { data } = await api.get(`/actividades/sinMateria`, {
        params: { page, per_page: perPage, ...filtros },
    });

    const { items, pagination } = data.data;

    return {
        items: adaptActividadList(items), // 🔥 reutilizas tu adapter
        currentPage: pagination.current_page,
        lastPage: pagination.total_pages,
        total: pagination.total,
        perPage: pagination.per_page,
    };
};

export const getActividadPorCodigo = async (codigoActividad) => {
    const { data } = await api.get(`/actividades/porCodigo/${codigoActividad}`);

    //return adaptActividadDetalle(data.data);
    return adaptActividad(data.data);
};
 
export const getRankingActividad = async (codigoActividad, page = 1, perPage = 10) => {
    const { data } = await api.get(`/actividades/listaRanking/${codigoActividad}`, {
        params: { page, per_page: perPage },
    });

    const { top3, items, pagination } = data.data;

    return {
        top3: adaptRankingList(top3),
        items: adaptRankingList(items), // sin posicion calculada en front
        currentPage: pagination.current_page,
        lastPage: pagination.total_pages,
        total: pagination.total,
        perPage: pagination.per_page,
    };
};

export const crearActividad = async (payload) => {
    const esFormData = payload instanceof FormData;

    const { data } = await api.post("/actividades", payload, {
        headers: esFormData ? { "Content-Type": "multipart/form-data" } : {},
    });

    return data;
};

export const exportarResultadosActividad = async (codigoActividad) => {
    const response = await api.get(
        `/actividades/exportarResultados/${codigoActividad}`,
        {
            responseType: "blob", // 👈 CLAVE para archivos
        }
    );

    return response.data;
};


export const entrarSalaActividad = async (codigoActividad) => {
    const { data } = await api.post(
        `/actividades/entrar/${codigoActividad}`
    );

    return data.data;  
};

export const salirSalaActividad = async (codigoActividad) => {
    const { data } = await api.post(`/actividades/salir/${codigoActividad}`);
    return data;
};

export const iniciarActividad = async (codigoActividad) => {
    const { data } = await api.post(`/actividades/iniciar/${codigoActividad}`);
    return data.data;
};