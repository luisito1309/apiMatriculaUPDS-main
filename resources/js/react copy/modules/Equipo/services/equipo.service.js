import api from "../../../service/apiClient";
import { adaptEquiposResponse } from "./adapters/CrearEquipo.adapter";
import { adaptEquiposList } from "./adapters/IndexEquipo.adapter";


// 🔥 Crear equipos para una actividad
export const crearEquiposActividad = async (codigoActividad) => {
    const { data } = await api.post(`/equipos/actividades/${codigoActividad}`);

    return adaptEquiposResponse(data.data);
};

export const getEquiposByActividad = async (codigoActividad) => {
    const { data } = await api.get(`/equipos/actividades/${codigoActividad}`);

    return {
        codigoActividad: data.data.codigoActividad,
        totalEquipos: data.data.totalEquipos,
        equipos: adaptEquiposList(data.data.equipos),
    };
};
export const getIslasEquipo = async (codigoActividad) => {
    const { data } = await api.get(`/equipos/isla/${codigoActividad}`);
    return data.data;
};



export const configurarEquipoAPI = async (codigoEquipo, payload) => {
    const { data } = await api.patch(
        `/equipos/configurar/${codigoEquipo}`,
        payload
    );

    return data.data;
};

