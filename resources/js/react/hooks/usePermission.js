import { useAuth } from "../context/AuthContext";

export const usePermission = () => {
    const { hasPermission, hasRole } = useAuth();
    return { hasPermission, hasRole };
};
