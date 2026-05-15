import api from "../../../service/apiClient";
import { adaptTipoActividadList }from './adapters/tipoActividad.adapter.js';
/**
 * Obtiene todos los tipos de actividades desde el backend.
 * @returns {Promise<Array>} Lista de tipos de actividades.
 */
export const getTiposActividades = async () => {
    const { data } = await api.get("/tiposActividades");

    return adaptTipoActividadList(data.data);
};
