import api from "../../../service/apiClient.js";
import { adaptMinijuegoList }from './adapters/minijuego.adapter.js';
/**
 * Obtiene todos los tipos de actividades desde el backend.
 * @returns {Promise<Array>} Lista de tipos de actividades.
 */
export const getMinijuego = async () => {
    const { data } = await api.get("/minijuegos");

    return adaptMinijuegoList(data.data);
};
