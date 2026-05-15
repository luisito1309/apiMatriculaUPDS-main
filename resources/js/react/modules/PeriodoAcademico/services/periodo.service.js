import api from "../../../service/apiClient";  

export const obtenerPeriodosPorSistema = (sistema) =>
    api.get("/periodos/sistema", { params: { sistema } });
