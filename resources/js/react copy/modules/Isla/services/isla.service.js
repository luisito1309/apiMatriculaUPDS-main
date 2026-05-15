import api from "../../../service/apiClient";
import { adaptIslasList } from "./adapters/isla.adapter";

export const getIslas = async () => {
    const { data } = await api.get("/islas");

    return adaptIslasList(data.data);
};

 