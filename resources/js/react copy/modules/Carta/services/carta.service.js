import api from "../../../service/apiClient";
import { adaptCartasList } from "./adapters/carta.adapter";

export const getCartas = async () => {
    const { data } = await api.get("/cartas");

    return adaptCartasList(data.data);
};
