import { createContext, useContext } from "react";
import { AuthProvider  } from "./AuthContext";

export const PermissionContext = createContext();

export const PermissionProvider = ({ children }) => {
    const { user } = useContext(AuthProvider );

    const hasPermission = (perm) => {
        if (!user) return false;
        return user.permissions.includes(perm);
    };

    return (
        <PermissionContext.Provider value={{ hasPermission }}>
            {children}
        </PermissionContext.Provider>
    );
};
