// modules/perfil/services/certificadoService.js
import api from "../../../service/apiClient";

export const getMisCertificados = async () => {
    const response = await api.get("/certificados/usuarios");
    return response.data;
};
