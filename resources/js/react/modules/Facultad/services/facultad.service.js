import api from "../../../service/apiClient";
import { facultadAdapter } from "./adapters/facultad.adapter";

export const facultadService = {
    index: async () => {
        const { data } = await api.get("/facultades");
        return facultadAdapter.toCollection(data.data);
    },
};
