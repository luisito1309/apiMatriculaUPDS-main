import api from "../../../service/apiClient";
import { adaptMateriaHabilitadaList } from './adapters/materiaHabilitada.adapter';



export const getMateriaHabilitadas = async (filtros = {}, page = 1, perPage = 10) => {
    const { data } = await api.get("/materiaHabilitadas", {
        params: { page, per_page: perPage, ...filtros },
    });

    const { items, pagination } = data.data;

    return {
        items: adaptMateriaHabilitadaList(items),
        currentPage: pagination.current_page,
        lastPage: pagination.total_pages,
        total: pagination.total,
        perPage: pagination.per_page,
    };
};
export const crearMateriaOfertada = (payload) =>
    api.post("/materiaHabilitadas/crear", payload);
 
export const cambiarEstadoInscripcion = (idInscripcion, estado) =>
    api.patch(`/materiaHabilitadas/inscripcion/${idInscripcion}/estado`, {
        estado,
    });










