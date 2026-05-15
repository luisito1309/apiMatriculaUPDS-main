import React from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import { menuConfig } from "../layouts/components/menu.config";

import LoginPage from "../modules/Auth/pages/LoginPage";
import RegisterPage from "../modules/Auth/pages/RegisterPage";
import Error404 from "../modules/Auth/pages/NotFoundPage";

import UnauthorizedPage from "../modules/Auth/pages/UnauthorizedPage";
import InscripcionQR from "../modules/MateriaHabilitada/pages/InscripcionQR";

const generateRoutes = (items) => {
    return items.flatMap((item) => {
        // 🔥 Si tiene hijos → recorrer recursivamente
        if (item.children) {
            return generateRoutes(item.children);
        }

        // Si no tiene ruta o componente → ignorar
        if (!item.path || !item.element) return [];

        const Component = item.element;

        return (
            <Route
                key={item.path}
                path={item.path}
                element={
                    <ProtectedRoute
                        requiredRole={item.role}
                        requiredPermission={item.permission}
                    >
                        <Component />
                    </ProtectedRoute>
                }
            />
        );
    });
};

export default function AppRouter() {
    return (
        <Router>
            <Routes>
                {/* Públicas */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/Error404" element={<Error404 />} />
                <Route path="/Unauthorized" element={<UnauthorizedPage />} />

                <Route
                    path="/inscripcion/:codigoMateria"
                    element={<InscripcionQR />}
                />

                {/* Layout protegido */}
                <Route
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                >
                    {generateRoutes(menuConfig)}
                </Route>

                <Route path="*" element={<Navigate to="/Error404" replace />} />
            </Routes>
        </Router>
    );
}
