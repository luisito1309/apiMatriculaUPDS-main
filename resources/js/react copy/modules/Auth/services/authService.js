import api from "../../../services/apiClient";

export const authService = {
    login: (data) => api.post("/login", data),
    register: (data) => api.post("/register", data),
    logout: () => api.post("/logout"),
    me: () => api.get("/user"),
};
