import React, { createContext, useState, useEffect, useContext, useCallback } from "react";
import api from "../service/apiClient";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);

    // ── Centraliza la hidratación del estado desde un objeto user ──
    const hydrateUser = useCallback((userData) => {
        setUser(userData);
        setRoles(userData?.roles || []);
        setPermissions(userData?.permissions || []);
    }, []);

    // ── Limpia todo el estado de sesión ──
    const clearSession = useCallback(() => {
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
        setUser(null);
        setRoles([]);
        setPermissions([]);
    }, []);

    // ── Recuperar sesión activa al montar ──
    const fetchUser = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            const response = await api.get("/user");
            const userData = response.data.data.user;
            hydrateUser(userData);
        } catch (error) {
            const status = error.response?.status;
            // Solo limpiar sesión si el token es inválido/expirado (401)
            // No limpiar en errores de red (sin status)
            if (status === 401) {
                clearSession();
            }
        } finally {
            setLoading(false);
        }
    }, [hydrateUser, clearSession]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    // ── Login ──
    const login = async (usuario, password) => {
        try {
            const response = await api.post("/login", { usuario, password });
            const { data } = response.data;
            const token = data.token.access_token;
            const userData = data.user;

            localStorage.setItem("token", token);
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            hydrateUser(userData);

            return { success: true, user: userData };
        } catch (error) {
            const status = error.response?.status;
            const serverMsg = error.response?.data?.message;

            const messages = {
                401: "Usuario o contraseña incorrectos.",
                403: serverMsg || "Tu cuenta está suspendida.",
                422: "Datos inválidos, revisa los campos.",
                500: "Error interno del servidor.",
            };

            return {
                success: false,
                error: messages[status] || "Error al conectar con el servidor.",
            };
        }
    };

    // ── Logout ──
    const logout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            // Ignorar errores de red en logout — igual limpiamos
            console.warn("Logout error:", error.message);
        } finally {
            clearSession();
        }
    };

    // ── Registro ──
    const register = async (usuario, password) => {
        try {
            const response = await api.post("/register", { usuario, password });
            const { data } = response.data;
            const token = data.token.access_token;
            const userData = data.user;

            // Auto-login tras registro
            localStorage.setItem("token", token);
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            hydrateUser(userData);

            return { success: true, user: userData };
        } catch (error) {
            const status = error.response?.status;
            const serverMsg = error.response?.data?.message;

            const messages = {
                422: serverMsg || "El usuario ya existe o los datos son inválidos.",
                500: "Error interno del servidor.",
            };

            return {
                success: false,
                error: messages[status] || serverMsg || "Error al registrar.",
            };
        }
    };

    // ── Helpers de permisos ──
    const hasRole = useCallback((role) => roles.includes(role), [roles]);
    const hasPermission = useCallback((perm) => !perm || permissions.includes(perm), [permissions]);

    return (
        <AuthContext.Provider
            value={{
                user,
                roles,
                permissions,
                loading,
                login,
                logout,
                register,
                hasRole,
                hasPermission,
                fetchUser, // útil si necesitas refrescar el perfil manualmente
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);