import api from "../../../service/apiClient";
import { adaptMateriaEstudianteList } from "./adapters/materiaEstudiante.adapter";

export const getMateriaEstudiantes = async (filtros = {}, page = 1, perPage = 10) => {
    const { data } = await api.get("/materiaEstudiantes", {
        params: { page, per_page: perPage, ...filtros },
    });

    const { items, pagination } = data.data;

    return {
        items: adaptMateriaEstudianteList(items),
        currentPage: pagination.current_page,
        lastPage: pagination.total_pages,
        total: pagination.total,
        perPage: pagination.per_page,
    };
};


export const getInfoMateria = (codigo) =>
    api.get(`/materiaEstudiante/inscripcion/${codigo}`);

export const inscribirseMateria = (codigo) =>
    api.post(`/materiaEstudiantes/inscripcion/${codigo}`);