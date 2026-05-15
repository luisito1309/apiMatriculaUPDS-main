import api from "../../../service/apiClient";

export const buscarMaterias = (search = "") =>
    api.get("/materias", { params: { search } });
